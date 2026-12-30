/* The offer, in one place. The site, the form, the emails and the dashboard all read from here.
   Change LIVE prices or EARLY_BIRD below and every page follows. */
export const OFFER = 'early-bird-v3';   // saved with each registration. Change it if prices change, so earlier quotes stay traceable
export const EARLY_BIRD = 0.25;         // minimum discount off the live price for the same length
export const TERMS = [
  { id: '1', months: 1, name: 'Month by month', short: 'Monthly' },
  { id: '6', months: 6, name: '6 months', short: '6 months' },
  { id: '12', months: 12, name: '12 months', short: '12 months' },
  { id: '24', months: 24, name: '24 months', short: '24 months' },
];
/* One rule at every size: the first site, then a flat amount for each extra site. */
export const MIN_SITES = 2;
export const FIRST = { 1: 29, 6: 27, 12: 26, 24: 23 };
export const EXTRA = { 1: 19, 6: 18, 12: 17, 24: 15 };
export const liveFor = (locations, termId) => FIRST[termId] + (locations - 1) * EXTRA[termId];
const startingAt = (n) => Object.fromEntries(TERMS.map((t) => [t.id, liveFor(n, t.id)]));
/* Groups only: there is no plan for one site. The plans are size bands. `live` is the price at the smallest size in each one. */
export const TIERS = [
  { id: 'small', name: 'Small Group', sites: '2 to 5 sites', min: 2, max: 5, live: startingAt(2) },
  { id: 'large', name: 'Large Group', sites: '6 to 25 sites', min: 6, max: 25, live: startingAt(6) },
];
export const LARGE = { id: 'enterprise', name: 'Enterprise', from: 499 };
export const tierFor = (n) => TIERS.find((t) => n >= t.min && n <= t.max) || null;
export const termFor = (id) => TERMS.find((t) => t.id === String(id)) || null;
/** Whole pounds, always rounded down, so the discount is never smaller than advertised. */
export const early = (live) => Math.floor(live * (1 - EARLY_BIRD) + 1e-9);
/** Price per extra site in pounds and pence, e.g. 11.25 -> "£11.25", 9 -> "£9". */
export const perSite = (n) => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
export const extraEarly = (live) => live * (1 - EARLY_BIRD);
export function quote(locations, termId) {
  const term = termFor(termId); if (!term || !(locations >= MIN_SITES)) return null;
  const tier = tierFor(locations); if (!tier) return { tier: LARGE.id, tierName: LARGE.name, term: term.id, months: term.months, custom: true };
  const live = liveFor(locations, term.id), monthly = early(live);
  return { tier: tier.id, tierName: tier.name, term: term.id, months: term.months, monthly, live, total: monthly * term.months, saving: (live - monthly) * term.months, custom: false };
}
