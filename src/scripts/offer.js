import { TIERS, FIRST, EXTRA, termFor, early, perSite, extraEarly, quote } from '../lib/pricing.mjs'; import { track } from './track.js';
document.querySelectorAll('[data-offer]').forEach((box) => box.addEventListener('change', (e) => {
  const t = termFor(e.target.value); if (!t) return;
  for (const p of TIERS) { const li = box.querySelector(`[data-tier=${p.id}]`); li.querySelector('[data-early]').textContent = `£${early(p.live[t.id])}`; li.querySelector('[data-live]').textContent = `£${p.live[t.id]}`; }
  box.querySelector('[data-first]').textContent = perSite(extraEarly(FIRST[t.id])); box.querySelector('[data-extra]').textContent = perSite(extraEarly(EXTRA[t.id]));
  const q = quote(10, t.id), saves = `a group with 10 sites pays £${q.monthly} a month and saves £${q.saving.toLocaleString('en-GB')}`;
  box.querySelector('[data-saved]').textContent = t.months === 1 ? `Month by month, the early price covers your first month only. In that month, ${saves}.` : `Over ${t.months} months, ${saves} against the live price.`;
  /* Carry a length into the form only when someone has actually chosen one, so the default never skews the results. */
  document.querySelectorAll('a[href*="join/"]').forEach((a) => { const [path, q] = a.getAttribute('href').split('?'); const s = new URLSearchParams(q); s.set('term', t.id); a.setAttribute('href', path + '?' + s); });
  track('offer_term_view', { term: t.id });
}));
