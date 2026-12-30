import { exposure, roi, parseAll, parseField, money, count, pct, EXPOSURE_DEFAULTS, ROI_DEFAULTS } from '../lib/calc.mjs';
import { track } from './track.js';
const form = document.querySelector('[data-calc]'); const kind = form.dataset.calc;
const defaults = kind === 'exposure' ? { ...EXPOSURE_DEFAULTS, deposit: '0.20' } : ROI_DEFAULTS; const names = Object.keys(defaults);
const out = (k, v) => document.querySelectorAll(`[data-out="${k}"]`).forEach((n) => { n.textContent = v; });
const params = new URLSearchParams(location.search);
for (const n of names) if (params.has(n) && !parseField(n, params.get(n)).error) form.elements[n].value = params.get(n);
const status = document.querySelector('[data-status]'), results = document.querySelector('[data-results]');
let timer;
function show() {
  const raw = Object.fromEntries(names.map((n) => [n, form.elements[n].value])); const { values, errors, ok } = parseAll(names, raw);
  for (const n of names) { const f = form.elements[n]; document.getElementById(`${n}-err`).textContent = errors[n] || ''; if (errors[n]) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); }
  results.hidden = !ok; status.hidden = ok; if (!ok) return null;
  if (kind === 'exposure') {
    const r = exposure(values);
    out('annualContainers', count(r.annualContainers)); for (const k of ['monthlyDeposits', 'annualDeposits', 'annualBorne', 'monthlyUnrecovered', 'annualUnrecovered']) out(k, money(r[k]));
    const [a, b] = document.querySelectorAll('.out .bar > span'); a.style.flexGrow = 100 - values.unrecovered; b.style.flexGrow = values.unrecovered; b.hidden = values.unrecovered === 0; a.hidden = values.unrecovered === 100;
    document.querySelector('.out .bar').setAttribute('aria-label', `${pct(100 - values.unrecovered)} recovered, ${pct(values.unrecovered)} not recovered`);
    document.querySelector('[data-roi]').href = `/roi-calculator/?deposits=${Math.round(r.annualBorne)}&unrecovered=${values.unrecovered}&improvement=${Math.min(2, values.unrecovered)}`;
  } else {
    const r = roi(values);
    out('additional', money(r.additional)); out('annualCost', money(r.annualCost)); out('net', money(r.net)); out('returnPct', r.returnPct === null ? 'No cost to compare' : pct(r.returnPct, 0)); out('breakEven', r.breakEvenPoints === null ? 'No deposits entered' : `${money(r.breakEvenAmount)} (${pct(r.breakEvenPoints, 2)} of deposits)`); out('containers', count(Math.ceil(r.annualCost / 0.2 - 1e-9)));
    const note = document.querySelector('[data-verdict]');
    note.textContent = r.capped ? `You can’t recover more than is missing, so we’ve used ${pct(r.applied)} as the improvement.` : !r.breakEvenPossible ? "On these numbers your whole shortfall is smaller than the subscription. It wouldn’t pay for itself." : r.net < 0 ? "On these numbers it wouldn’t pay for itself. You’d need a bigger improvement or a cheaper plan." : 'On these numbers it would cover its cost, if the improvement you assumed really happened.';
  }
  return values;
}
form.addEventListener('input', () => { const name = kind === 'exposure' ? 'calculator' : 'roi_calculation'; if (kind === 'exposure') track('calculator_start', {}, { single: true }); const v = show(); clearTimeout(timer); if (v) timer = setTimeout(() => track(`${name}_complete`, { tool: kind }, { single: true }), 1500); });
form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('reset', (e) => { e.preventDefault(); for (const n of names) form.elements[n].value = defaults[n]; show(); form.elements[names[0]].focus(); });
show();
/* On a phone the results sit below the form, so keep the headline figure in view while someone types. */
const dock = document.querySelector('[data-result-dock]'); let formSeen = false, outSeen = false;
const io = new IntersectionObserver((es) => { for (const e of es) { if (e.target === form) formSeen = e.isIntersecting; else outSeen = e.isIntersecting; } dock.classList.toggle('show', formSeen && !outSeen); }, { threshold: .15 }); io.observe(form); io.observe(document.querySelector('.out .total'));
