/* Dashboard sums. Every figure comes from stored registrations. */
import { planFor } from '../data/site.mjs';
export const exposureOf = (l) => (l.containers ? l.locations * l.containers * 12 * 0.2 : null);
export function summarise(leads) {
  const tally = (f) => leads.reduce((m, l) => { const k = f(l) || ''; m[k] = (m[k] || 0) + 1; return m; }, {});
  const active = leads.filter((l) => l.status !== 'not-interested'); const known = active.map(exposureOf).filter((x) => x !== null); const mrr = (ls) => ls.reduce((t, l) => t + planFor(l.locations).price, 0);
  const yes = active.filter((l) => l.wouldPay === 'yes'), maybe = active.filter((l) => l.wouldPay === 'possibly'); const weeks = {};
  for (const l of leads) { const d = new Date(l.createdAt); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); const k = d.toISOString().slice(0, 10); weeks[k] = (weeks[k] || 0) + 1; }
  return { total: leads.length, target: leads.filter((l) => l.locations >= 5 && l.locations <= 50).length, pilotYes: leads.filter((l) => l.pilot === 'yes').length, payYes: leads.filter((l) => l.wouldPay === 'yes').length, exposure: known.reduce((a, b) => a + b, 0), exposureFrom: known.length, mrrYes: mrr(yes), mrrMaybe: mrr(maybe), yesCount: yes.length, maybeCount: maybe.length, tally, weeks };
}
export const SIZES = [['1', '1 site', 1, 1], ['2-4', '2 to 4', 2, 4], ['5-50', '5 to 50 (target)', 5, 50], ['51+', 'More than 50', 51, Infinity]];
export const sizeOf = (n) => SIZES.find(([, , a, b]) => n >= a && n <= b)?.[0];
