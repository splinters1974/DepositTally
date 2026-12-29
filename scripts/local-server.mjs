/* Local stand-in for Netlify: serves dist/ and runs the functions against a local blob store. */
import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { BlobsServer } from '@netlify/blobs/server';
const root = new URL('..', import.meta.url).pathname;
const port = Number(process.env.PORT || 4321);
const dir = join(root, '.local-data');
await mkdir(dir, { recursive: true });
const blobs = new BlobsServer({ directory: dir, token: 'local', port: 0 });
const { port: bp } = await blobs.start();
const edge = `http://localhost:${bp}`;
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: edge, uncachedEdgeURL: edge, siteID: 'local', token: 'local' })).toString('base64');
const load = async (n) => (await import(`../netlify/functions/${n}.mjs`)).default;
const [submit, login, admin] = await Promise.all(['submit', 'admin-login', 'admin'].map(load));
const toml = await readFile(join(root, 'netlify.toml'), 'utf8');
const csp = /Content-Security-Policy = "([^"]+)"/.exec(toml)?.[1];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
createServer(async (rq, rs) => {
  const url = new URL(rq.url, `http://${rq.headers.host}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      const chunks = []; for await (const c of rq) chunks.push(c);
      const request = new Request(url, { method: rq.method, headers: rq.headers, ...(chunks.length ? { body: Buffer.concat(chunks) } : {}) });
      const context = { deploy: { context: process.env.FAKE_CONTEXT || 'dev' } };
      const fn = url.pathname === '/api/submit' ? submit : url.pathname === '/api/admin/login' ? login : url.pathname.startsWith('/api/admin/') ? admin : null;
      const r = fn ? await fn(request, context) : new Response('Not found', { status: 404 });
      rs.writeHead(r.status, Object.fromEntries(r.headers)); rs.end(Buffer.from(await r.arrayBuffer())); return;
    }
    let p = join(root, 'dist', normalize(decodeURIComponent(url.pathname)));
    let s = await stat(p).catch(() => null);
    if (s?.isDirectory()) { if (!url.pathname.endsWith('/')) { rs.writeHead(301, { location: url.pathname + '/' + url.search }); return rs.end(); } p = join(p, 'index.html'); s = await stat(p).catch(() => null); }
    const ok = Boolean(s); if (!ok) p = join(root, 'dist/404.html');
    rs.writeHead(ok ? 200 : 404, { 'content-type': types[extname(p)] || 'application/octet-stream', ...(csp ? { 'content-security-policy': csp } : {}), 'cache-control': 'public, max-age=3600' });
    rs.end(await readFile(p));
  } catch (e) { console.error(e); rs.writeHead(500); rs.end('Error'); }
}).listen(port, () => console.log(`http://localhost:${port}`));
