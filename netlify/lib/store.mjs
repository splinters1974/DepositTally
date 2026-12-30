import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
import { isLive } from './env.mjs';

/* EU region is pinned on every call. Preview deploys use a separate store so
   testing can never touch live leads. */
export function leadStore(context) {
  return getStore({ name: isLive(context) ? 'leads-production' : 'leads-preview', region: 'eu-central-1', consistency: 'strong' });
}
export const emailKey = (email) => createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 40);

export async function readAll(store, prefix) {
  const { blobs } = await store.list({ prefix });
  const out = [];
  for (let i = 0; i < blobs.length; i += 25) {
    const batch = await Promise.all(blobs.slice(i, i + 25).map((b) => store.get(b.key, { type: 'json' })));
    out.push(...batch.filter(Boolean));
  }
  return out;
}

/** Update one record safely: retries if someone else changed it first. */
export async function update(store, key, change) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const entry = await store.getWithMetadata(key, { type: 'json' });
    if (!entry) return null;
    const next = change(structuredClone(entry.data));
    const { modified } = await store.setJSON(key, next, { onlyIfMatch: entry.etag });
    if (modified) return next;
  }
  throw new Error('Record is being changed by another request');
}
