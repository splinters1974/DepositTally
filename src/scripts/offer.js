import { TIERS, termFor, early } from '../lib/pricing.mjs'; import { track } from './track.js';
document.querySelectorAll('[data-offer]').forEach((box) => box.addEventListener('change', (e) => {
  const t = termFor(e.target.value); if (!t) return;
  for (const p of TIERS) { const li = box.querySelector(`[data-tier=${p.id}]`); li.querySelector('[data-early]').textContent = `£${early(p.live[t.id])}`; li.querySelector('[data-live]').textContent = `£${p.live[t.id]}`; }
  const b = TIERS[1], save = (b.live[t.id] - early(b.live[t.id])) * t.months;
  box.querySelector('[data-saved]').textContent = t.months === 1 ? `Month by month, the early price covers your first month only. A Business group saves £${save}.` : `Over ${t.months} months, a Business group saves £${save.toLocaleString('en-GB')} against the live price.`;
  /* Carry a length into the form only when someone has actually chosen one, so the default never skews the results. */
  document.querySelectorAll('a[href*="join/"]').forEach((a) => { const u = new URL(a.href); u.searchParams.set('term', t.id); a.href = u.href; });
  track('offer_term_view', { term: t.id });
}));
