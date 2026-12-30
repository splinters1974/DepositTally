import { payback, perDay, verdict, PAYBACK_DEFAULTS as D } from '../lib/payback.mjs'; import { parseAll, parseField, money, count, pct } from '../lib/calc.mjs'; import { track } from './track.js';
const box = document.querySelector('[data-payback]'), form = box.querySelector('form'), names = Object.keys(D), assume = form.querySelector('[data-assume]');
const out = (k, v) => document.querySelectorAll(`[data-out="${k}"]`).forEach((n) => { n.textContent = v; });
const params = new URLSearchParams(location.search); let timer;
for (const n of names) if (params.has(n) && !parseField(n, params.get(n)).error) { form.elements[n].value = params.get(n); if (n === 'containers') form.elements.venue.value = 'other'; }
function show() {
  const { values, errors } = parseAll(names, Object.fromEntries(names.map((n) => [n, form.elements[n].value])));
  if (values.locations < 2) errors.locations = 'DepositTally is for groups, so enter 2 or more sites. For one site, use our free spreadsheet.';
  for (const n of names) { document.getElementById(`${n}-err`).textContent = errors[n] || ''; if (errors[n]) form.elements[n].setAttribute('aria-invalid', 'true'); else form.elements[n].removeAttribute('aria-invalid'); }
  if (errors.unrecovered || errors.found || errors.borne) assume.open = true;
  const ok = !Object.keys(errors).length; box.querySelector('[data-results]').hidden = !ok; box.querySelector('[data-status]').hidden = ok; if (!ok) return false;
  const term = form.elements.term.value, r = payback({ ...values, term }), good = r.net >= 0;
  out('need', perDay(r.perSiteDay)); out('share', r.shareNeeded === null ? 'more than all' : pct(r.shareNeeded)); out('priceLabel', r.custom ? 'Early bird price, Enterprise (we’d quote)' : `Early bird price, ${r.tierName}`); out('price', `${r.custom ? 'from ' : ''}${money(r.monthly)} a month`);
  out('deposits', money(r.deposits)); out('lostLabel', `Lost if ${pct(values.unrecovered)} never comes back`); out('lost', money(r.lost)); out('recoveredLabel', `Recovered if we help you find ${pct(values.found)} of that`); out('recovered', money(r.recovered)); out('cost', money(r.cost));
  out('netLabel', good ? 'You’d be better off by, in a year' : 'You’d be worse off by, in a year'); out('net', money(Math.abs(r.net))); out('live', money(r.live)); out('netLive', `${r.netLive < 0 ? 'a loss' : 'a gain'} of ${money(Math.abs(r.netLive))}`);
  box.querySelector('[data-verdict]').textContent = verdict(r);
  const yes = box.querySelector('[data-yes]'); yes.hidden = !good; box.querySelector('[data-no]').hidden = good; yes.setAttribute('href', `${yes.getAttribute('href').split('?')[0]}?${new URLSearchParams({ locations: values.locations, term })}`);
  return true;
}
form.addEventListener('change', (e) => { if (e.target.name === 'venue' && e.target.dataset.n) { form.elements.containers.value = count(Number(e.target.dataset.n)); show(); } });
form.addEventListener('input', () => { const ok = show(); clearTimeout(timer); if (ok) timer = setTimeout(() => track('roi_calculation_complete', { tool: 'roi' }, { single: true }), 1500); });
form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('reset', (e) => { e.preventDefault(); for (const n of names) form.elements[n].value = n === 'containers' ? count(D[n]) : D[n]; form.elements.venue.value = 'hotel'; form.elements.term.value = '12'; show(); form.elements.locations.focus(); });
show();
const dock = document.querySelector('[data-result-dock]');
if (dock) { let formSeen = false, outSeen = false; const need = box.querySelector('.need'); const io = new IntersectionObserver((es) => { for (const e of es) { if (e.target === form) formSeen = e.isIntersecting; else outSeen = e.isIntersecting; } dock.classList.toggle('show', formSeen && !outSeen); }, { threshold: .1 }); io.observe(form); io.observe(need); }
