/* The offer, in one place. The site, the form, the emails and the dashboard all read from here.
   Change LIVE prices or EARLY_BIRD below and every page follows. */
export const OFFER = 'early-bird-v2';   // saved with each registration. Change it if prices change, so earlier quotes stay traceable
export const EARLY_BIRD = 0.25;         // minimum discount off the live price for the same length
export const TERMS = [
  { id: '1', months: 1, name: 'Month by month', short: 'Monthly' },
  { id: '6', months: 6, name: '6 months', short: '6 months' },
  { id: '12', months: 12, name: '12 months', short: '12 months' },
  { id: '24', months: 24, name: '24 months', short: '24 months' },
];
export const TIERS = [
  { id: 'single', name: 'Single Site', sites: '1 site', min: 1, max: 1, live: { 1: 29, 6: 27, 12: 26, 24: 23 }, fit: 'Only worth it if you sell a lot of cans and plastic bottles.' },
  { id: 'small', name: 'Small Group', sites: '2 to 5 sites', min: 2, max: 5, live: { 1: 99, 6: 94, 12: 89, 24: 79 }, fit: 'Compare your sites side by side.' },
  { id: 'large', name: 'Large Group', sites: '6 to 25 sites', min: 6, max: 25, live: { 1: 249, 6: 237, 12: 224, 24: 199 }, included: 10, extra: { 1: 15, 6: 14, 12: 13, 24: 12 }, fit: 'For groups with a central finance team.' },
];
export const LARGE = { id: 'enterprise', name: 'Enterprise', from: 499 };
export const tierFor = (n) => TIERS.find((t) => n >= t.min && n <= t.max) || null;
export const termFor = (id) => TERMS.find((t) => t.id === String(id)) || null;
/** Whole pounds, always rounded down, so the discount is never smaller than advertised. */
export const early = (live) => Math.floor(live * (1 - EARLY_BIRD) + 1e-9);
/** Live price for a tier. Large Group covers its first 10 sites, then each further site adds a little. */
export const liveFor = (tier, locations, termId) => tier.live[termId] + (tier.extra ? Math.max(0, locations - tier.included) * tier.extra[termId] : 0);
/** Price per extra site in pounds and pence, e.g. 11.25 -> "£11.25", 9 -> "£9". */
export const perSite = (n) => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
export const extraEarly = (live) => live * (1 - EARLY_BIRD);
export function quote(locations, termId) {
  const term = termFor(termId); if (!term || !(locations >= 1)) return null;
  const tier = tierFor(locations); if (!tier) return { tier: LARGE.id, tierName: LARGE.name, term: term.id, months: term.months, custom: true };
  const live = liveFor(tier, locations, term.id), monthly = early(live);
  return { tier: tier.id, tierName: tier.name, term: term.id, months: term.months, monthly, live, total: monthly * term.months, saving: (live - monthly) * term.months, custom: false };
}
