import { leadStore, readAll } from '../lib/store.mjs';
import { purge } from '../lib/retention.mjs';
/* Runs on the published site only: Mondays at 03:20 UTC. */
export default async (req, context) => {
  console.log(`Retention: removed ${await purge(leadStore(context), readAll)} expired records`);
};
export const config = { schedule: '20 3 * * 1' };
