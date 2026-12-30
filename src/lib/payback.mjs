/* Would DepositTally pay for itself? Pure calculations: no rounding here except the prices, which come from pricing.mjs. */
import { quote, early, LARGE } from './pricing.mjs';
export const DEPOSIT = 0.2;
/* Who we sell to: groups this size pay back at both prices on our assumptions. Used on the site and in the dashboard. */
export const TARGET = { sites: 5, containers: 2000 };
export const isTarget = (l) => l.locations >= TARGET.sites && l.containers >= TARGET.containers;
/* Example volumes, the same as on the sector pages. They are our assumptions, not industry figures. */
export const VENUES = [['hotel', 'Hotel', 3000], ['pub', 'Pub or restaurant', 1200], ['leisure', 'Leisure venue', 9000], ['other', 'Something else', null]];
export const PAYBACK_DEFAULTS = { locations: 15, containers: 3000, borne: 100, unrecovered: 10, found: 50 };
export function payback({ locations, containers, borne, unrecovered, found, term = '12' }) {
  const q = quote(locations, term); if (!q) return null;
  const monthly = q.custom ? early(LARGE.from) : q.monthly, live = q.custom ? LARGE.from : q.live;
  const deposits = locations * containers * 12 * DEPOSIT * (borne / 100), lost = deposits * (unrecovered / 100), recovered = lost * (found / 100), cost = monthly * 12;
  return { custom: q.custom, tierName: q.tierName, months: q.months, monthly, live, deposits, lost, recovered, cost, net: recovered - cost, netLive: recovered - live * 12,
    perSiteDay: cost / DEPOSIT / locations / 365, shareNeeded: deposits > 0 ? (cost / deposits) * 100 : null, possible: lost >= cost };
}
/** Always rounded up, so break-even is never understated. */
export const perDay = (n) => (Math.ceil(n * 10 - 1e-9) / 10).toLocaleString('en-GB');
export function verdict(r) {
  if (!r.possible) return 'It wouldn’t pay for itself. Everything you’d expect to lose comes to less than the subscription, so use our free spreadsheet instead.';
  if (r.net < 0) return 'It wouldn’t pay for itself on these assumptions. Our free spreadsheet is probably enough for now.';
  if (r.netLive < 0) return 'It would pay for itself at the early bird price, but not at the live price that follows.';
  return 'On these assumptions it would pay for itself, at both the early bird price and the live price.';
}
