import { json, sameOrigin, readJson } from '../lib/http.mjs';
import { adminReady, checkPassword, newCookie, clearCookie } from '../lib/session.mjs';
export default async (req) => {
  if (!sameOrigin(req)) return json({ error: 'Not allowed.' }, 403);
  if (req.method === 'DELETE') return json({ ok: true }, 200, { 'set-cookie': clearCookie() });
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (!adminReady()) return json({ error: 'The dashboard is locked. Set ADMIN_PASSWORD (14 characters or more) in Netlify, then redeploy.' }, 503);
  const body = await readJson(req, 1000);
  if (!checkPassword(body?.password)) {
    await new Promise((r) => setTimeout(r, 600));
    return json({ error: "That password isn't right." }, 401);
  }
  return json({ ok: true }, 200, { 'set-cookie': newCookie() });
};
export const config = { path: '/api/admin/login', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
