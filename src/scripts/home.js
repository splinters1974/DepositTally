import { exposure, parseAll, money } from '../lib/calc.mjs'; import { payback, perDay, PAYBACK_DEFAULTS } from '../lib/payback.mjs'; import { track } from './track.js';
const form = document.getElementById('saying'), out = form.querySelector('output'), err = form.querySelector('.err'), more = document.getElementById('saying-more'), names = ['locations', 'containers', 'unrecovered'];
const fit = (i) => i.style.setProperty('--n', Math.max(1, i.value.length)); let timer;
form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('input', () => {
  track('calculator_start', {}, { single: true }); names.forEach((n) => fit(form.elements[n])); const { values, errors, ok } = parseAll(names, Object.fromEntries(names.map((n) => [n, form.elements[n].value])));
  err.textContent = Object.values(errors)[0] || ''; for (const n of names) form.elements[n].toggleAttribute('aria-invalid', false); for (const n of Object.keys(errors)) form.elements[n].setAttribute('aria-invalid', 'true'); if (!ok) return;
  out.textContent = money(exposure({ ...values, deposit: .2, borne: 100 }).annualUnrecovered); more.setAttribute('href', `${more.getAttribute('href').split('?')[0]}?${new URLSearchParams(values)}`); const c = document.querySelector('[data-cover]'), pay = document.getElementById('saying-pay'), r = values.locations >= 1 && payback({ ...PAYBACK_DEFAULTS, ...values }); c.hidden = !r; if (r) { const b = document.createElement('b'); b.textContent = perDay(r.perSiteDay); c.replaceChildren(`At ${r.custom ? 'around ' : ''}${money(r.monthly)} a month, DepositTally would cover its cost if each site got back `, b, ' more containers a day.'); pay.setAttribute('href', `${pay.getAttribute('href').split('?')[0]}?${new URLSearchParams(values)}`); } clearTimeout(timer); timer = setTimeout(() => track('calculator_complete', { tool: 'home' }, { single: true }), 1500);
});
for (const n of names) form.elements[n].addEventListener('focus', (e) => e.target.select());
