import { json, sameOrigin, readJson } from '../lib/http.mjs';
import { isSignedIn } from '../lib/session.mjs';
import { leadStore, readAll, update } from '../lib/store.mjs';
import { isStatus, cleanNotes } from '../lib/validate.mjs';
import { expiresAt, retentionMonths } from '../lib/retention.mjs';
import { emailReady } from '../lib/email.mjs';
import { isLive } from '../lib/env.mjs';
import { toCsv } from '../lib/csv.mjs';

export default async (req, context) => {
  if (!isSignedIn(req)) return json({ error: 'Sign in first.' }, 401);
  if (req.method !== 'GET' && !sameOrigin(req)) return json({ error: 'Not allowed.' }, 403);
  const { pathname } = new URL(req.url);
  const store = leadStore(context);
  const newest = (a, b) => b.createdAt.localeCompare(a.createdAt);
  try {
    if (req.method === 'GET' && pathname === '/api/admin/leads') {
      const [leads, messages] = await Promise.all([readAll(store, 'lead/'), readAll(store, 'message/')]);
      const dated = (r) => ({ ...r, expiresAt: expiresAt(r).toISOString() });
      return json({ leads: leads.map(dated).sort(newest), messages: messages.map(dated).sort(newest), retentionMonths: retentionMonths(), emailReady: emailReady(), environment: isLive(context) ? 'live' : 'preview' });
    }
    if (req.method === 'GET' && pathname === '/api/admin/leads.csv') {
      const leads = (await readAll(store, 'lead/')).sort(newest);
      return new Response('\ufeff' + toCsv(leads), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="deposittally-leads-${new Date().toISOString().slice(0, 10)}.csv"`, 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
    }
    const m = /^\/api\/admin\/(lead|message)\/([0-9a-f-]{36,40})$/.exec(pathname);
    if (m && req.method === 'PATCH' && m[1] === 'lead') {
      const body = await readJson(req);
      if (!body || (body.status !== undefined && !isStatus(body.status))) return json({ error: 'That status is not recognised.' }, 422);
      const saved = await update(store, `lead/${m[2]}`, (r) => ({ ...r, ...(body.status !== undefined ? { status: body.status } : {}), ...(body.notes !== undefined ? { notes: cleanNotes(body.notes) } : {}), lastActivityAt: new Date().toISOString() }));
      return saved ? json({ lead: { ...saved, expiresAt: expiresAt(saved).toISOString() } }) : json({ error: 'That lead no longer exists.' }, 404);
    }
    if (m && req.method === 'DELETE') { await store.delete(`${m[1]}/${m[2]}`); return json({ ok: true }); }
    return json({ error: 'Not found.' }, 404);
  } catch (e) {
    console.error('Admin request failed:', e.name);
    return json({ error: "That didn't work. Try again." }, 503);
  }
};
export const config = { path: ['/api/admin/leads', '/api/admin/leads.csv', '/api/admin/lead/:id', '/api/admin/message/:id'] };
