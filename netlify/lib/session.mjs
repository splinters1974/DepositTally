import { createHmac, scryptSync, timingSafeEqual, randomBytes } from 'node:crypto';
import { env } from './env.mjs';
const COOKIE = '__Host-dt_admin';
const HOURS = 8;
const MIN_LENGTH = 14;
const cache = new Map();

/* The signing key comes from the password, so changing the password signs everyone out.
   With no password, or a short one, there is no key and nobody can sign in. */
function key() {
  const pw = env('ADMIN_PASSWORD');
  if (pw.length < MIN_LENGTH) return null;
  if (!cache.has(pw)) { cache.clear(); cache.set(pw, scryptSync(pw, 'deposittally-admin-v1', 32)); }
  return cache.get(pw);
}
const mac = (k, text) => createHmac('sha256', k).update(text).digest();
export const adminReady = () => key() !== null;

export function checkPassword(given) {
  const k = key();
  if (!k || typeof given !== 'string' || given.length > 200) return false;
  return timingSafeEqual(scryptSync(given, 'deposittally-admin-v1', 32), k);
}
export function newCookie() {
  const body = `${Date.now() + HOURS * 3600e3}.${randomBytes(12).toString('hex')}`;
  return `${COOKIE}=${body}.${mac(key(), body).toString('hex')}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HOURS * 3600}`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export function isSignedIn(req) {
  const k = key();
  if (!k) return false;
  const raw = (req.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  const m = /^(\d{13})\.([0-9a-f]{24})\.([0-9a-f]{64})$/.exec(raw || '');
  if (!m || Number(m[1]) < Date.now()) return false;
  return timingSafeEqual(Buffer.from(m[3], 'hex'), mac(k, `${m[1]}.${m[2]}`));
}
