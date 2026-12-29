import { env } from './env.mjs';
export const retentionMonths = () => { const n = Number(env('RETENTION_MONTHS')); return Number.isInteger(n) && n >= 1 && n <= 36 ? n : 12; };
export function expiresAt(record) {
  const d = new Date(record.lastActivityAt || record.createdAt);
  d.setUTCMonth(d.getUTCMonth() + retentionMonths());
  return d;
}
export async function purge(store, readAll, now = new Date()) {
  let removed = 0;
  for (const prefix of ['lead/', 'message/']) {
    for (const r of await readAll(store, prefix)) if (expiresAt(r) < now) { await store.delete(prefix + r.id); removed++; }
  }
  return removed;
}
