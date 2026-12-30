import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { BlobsServer } from '@netlify/blobs/server';
import submit from '../../netlify/functions/submit.mjs';
import login from '../../netlify/functions/admin-login.mjs';
import admin from '../../netlify/functions/admin.mjs';
import { leadStore, readAll } from '../../netlify/lib/store.mjs';
import { purge } from '../../netlify/lib/retention.mjs';
import { toCsv } from '../../netlify/lib/csv.mjs';
const H = 'https://example.test'; const ctx = { deploy: { context: 'deploy-preview' } };
const PW = 'unit-test-only-' + Math.random().toString(36).slice(2);
let server, dir;
const post = (body, headers = {}, method = 'POST', path = '/api/submit') => new Request(H + path, { method, headers: { origin: H, 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
const lead = { form: 'waitlist', elapsed: 9000, firstName: 'Test', lastName: 'Person', company: 'Example Hotels', email: 'Test.Person@example.com', sector: 'hotels', locations: '12', containers: '1,500', term: '24', wouldPay: 'possibly', quote: { monthly: 1 }, consent: true, attribution: { utm_source: 'linkedin', junk: 'x', utm_term: 'a@b.com' } };
before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'dt-')); server = new BlobsServer({ directory: dir, token: 't' }); const { port } = await server.start();
  const edgeURL = `http://localhost:${port}`; process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL, uncachedEdgeURL: edgeURL, siteID: 's', token: 't' })).toString('base64');
});
after(async () => { await server.stop(); await rm(dir, { recursive: true, force: true }); });

test('rejects wrong origin, bots and bad data without storing', async () => {
  assert.equal((await submit(post(lead, { origin: 'https://evil.test' }), ctx)).status, 403);
  assert.equal((await submit(new Request(H + '/api/submit'), ctx)).status, 405);
  assert.equal((await submit(post({ ...lead, website: 'spam' }), ctx)).status, 422);
  assert.equal((await submit(post({ ...lead, elapsed: 100 }), ctx)).status, 422);
  const r = await submit(post({ ...lead, email: 'nope', locations: '1', consent: false, sector: 'made-up', term: '99' }), ctx);
  assert.equal(r.status, 422); assert.deepEqual(Object.keys((await r.json()).fields).sort(), ['consent', 'email', 'locations', 'sector', 'term']);
  assert.equal((await readAll(leadStore(ctx), 'lead/')).length, 0);
});
test('stores a lead once, and a repeat gives the same reply', async () => {
  const a = await submit(post(lead), ctx); const b = await submit(post({ ...lead, email: 'test.person@EXAMPLE.com', company: 'Changed' }), ctx);
  assert.equal(await a.text(), await b.text());
  const all = await readAll(leadStore(ctx), 'lead/'); assert.equal(all.length, 1);
  assert.equal(all[0].company, 'Example Hotels'); assert.equal(all[0].repeats, 1); assert.equal(all[0].locations, 12); assert.equal(all[0].containers, 1500);
  assert.equal(all[0].quote.monthly, 141, 'price comes from the server, not the browser'); assert.equal(all[0].quote.live, 188); assert.equal(all[0].offer, 'early-bird-v3');
  assert.deepEqual(all[0].attribution, { utm_source: 'linkedin' });
});
test('production is closed until an operator is confirmed', async () => { assert.equal((await submit(post(lead), { deploy: { context: 'production' } })).status, 503);
  process.env.PRIVATE_STAGING = 'true'; const p = { deploy: { context: 'production' } }; assert.equal((await submit(post({ ...lead, email: 'staging@example.com' }), p)).status, 200); await leadStore(p).delete((await leadStore(p).list({ prefix: 'lead/' })).blobs.find((b) => b.key).key); delete process.env.PRIVATE_STAGING; });
test('dashboard is locked without a password, and every route needs a session', async () => {
  delete process.env.ADMIN_PASSWORD;
  assert.equal((await login(post({ password: '' }, {}, 'POST', '/api/admin/login'))).status, 503);
  process.env.ADMIN_PASSWORD = 'short'; assert.equal((await login(post({ password: 'short' }, {}, 'POST', '/api/admin/login'))).status, 503);
  process.env.ADMIN_PASSWORD = PW;
  for (const [m, p] of [['GET', 'leads'], ['GET', 'leads.csv'], ['PATCH', 'lead/' + 'a'.repeat(40)], ['DELETE', 'lead/' + 'a'.repeat(40)]]) {
    for (const cookie of ['', '__Host-dt_admin=9999999999999.' + 'a'.repeat(24) + '.' + 'b'.repeat(64)]) {
      const r = await admin(new Request(`${H}/api/admin/${p}`, { method: m, headers: { origin: H, cookie } }), ctx); assert.equal(r.status, 401); assert.ok(!(await r.text()).includes('example.com'));
    }
  }
  assert.equal((await login(post({ password: 'wrong-password-here' }, {}, 'POST', '/api/admin/login'))).status, 401);
});
test('signed-in owner can read, update, export and delete', async () => {
  const r = await login(post({ password: PW }, {}, 'POST', '/api/admin/login')); assert.equal(r.status, 200);
  const set = r.headers.get('set-cookie'); for (const f of ['HttpOnly', 'Secure', 'SameSite=Strict']) assert.ok(set.includes(f));
  const cookie = set.split(';')[0];
  const get = (p) => admin(new Request(`${H}/api/admin/${p}`, { headers: { cookie } }), ctx);
  const { leads } = await (await get('leads')).json(); assert.equal(leads.length, 1); assert.equal(leads[0].email, 'test.person@example.com');
  const id = leads[0].id;
  assert.equal((await admin(post({ status: 'qualified' }, { cookie, origin: 'https://evil.test' }, 'PATCH', `/api/admin/lead/${id}`), ctx)).status, 403);
  assert.equal((await admin(post({ status: 'bogus' }, { cookie }, 'PATCH', `/api/admin/lead/${id}`), ctx)).status, 422);
  const p = await (await admin(post({ status: 'qualified', notes: 'Call in Jan', email: 'hack@x.com' }, { cookie }, 'PATCH', `/api/admin/lead/${id}`), ctx)).json();
  assert.equal(p.lead.status, 'qualified'); assert.equal(p.lead.email, 'test.person@example.com');
  assert.ok((await (await get('leads.csv')).text()).includes('Call in Jan'));
  const day = new Request(`${H}/api/admin/lead/${id}`, { method: 'DELETE', headers: { cookie, origin: H } }); assert.equal((await admin(day, ctx)).status, 200);
  assert.equal((await readAll(leadStore(ctx), 'lead/')).length, 0);
  process.env.ADMIN_PASSWORD = PW + 'x'; assert.equal((await get('leads')).status, 401);
});
test('retention removes only expired records', async () => {
  const s = leadStore(ctx); await s.setJSON('lead/old', { id: 'old', createdAt: '2025-01-01T00:00:00Z' }); await s.setJSON('lead/new', { id: 'new', createdAt: new Date().toISOString() });
  assert.equal(await purge(s, readAll), 1); assert.deepEqual((await readAll(s, 'lead/')).map((x) => x.id), ['new']);
});
test('CSV neutralises spreadsheet formulas', () => { const c = toCsv([{ company: '=HYPERLINK("http://x")', status: 'new', locations: 3 }]); assert.ok(c.includes(`"'=HYPERLINK(`)); });
