import { track } from './track.js'; import { quote } from '../lib/pricing.mjs'; import { money } from '../lib/calc.mjs';
const form = document.querySelector('[data-form]'), kind = form.dataset.form; const summary = form.querySelector('[data-summary]'), button = form.querySelector('[type=submit]'); const began = performance.now(); let sending = false;
const params = new URLSearchParams(location.search);
const attribution = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].filter((k) => params.get(k)).map((k) => [k, params.get(k)]));
try { const r = document.referrer && new URL(document.referrer); if (r && r.host !== location.host) attribution.referrer = r.hostname; } catch { /* no referrer */ }
const holder = (name) => { const f = form.elements[name]; const n = f instanceof RadioNodeList ? f[0] : f; return n && { input: n, err: n.closest('.field, fieldset')?.querySelector('.err') }; };
function mark(name, message) { const h = holder(name); if (!h) return null; if (h.err) { h.err.textContent = message; h.err.id ||= `${name}-err`; } if (message) { h.input.setAttribute('aria-invalid', 'true'); const d = new Set((h.input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)); d.add(`${name}-err`); h.input.setAttribute('aria-describedby', [...d].join(' ')); } else h.input.removeAttribute('aria-invalid'); return h.input; }
const messages = { firstName: 'Enter your first name.', lastName: 'Enter your last name.', name: 'Enter your name.', company: 'Enter your company name.', email: 'Enter an email address like name@company.co.uk.', sector: 'Choose your sector.', locations: 'Enter 2 or more sites. For one site, our free spreadsheet will do the job.', message: 'Tell us a little more, at least 10 characters.', consent: 'Tick the box so we can contact you about your early bird price.', term: 'Choose how long you want to commit for.' };
function localErrors() { const e = {}; for (const f of form.querySelectorAll('[required]')) { const v = f.type === 'checkbox' ? f.checked : f.value.trim(); if (!v || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) || (f.name === 'locations' && (!/^[\d,]+$/.test(v) || Number(v.replace(/,/g, '')) < 2)) || (f.name === 'message' && v.length < 10)) e[f.name] = messages[f.name]; } if (kind === 'waitlist' && !form.elements.term.value) e.term = messages.term; return e; }
function currentQuote() { const n = form.elements.locations.value.replace(/,/g, '').trim(); return /^\d+$/.test(n) && Number(n) >= 2 && Number(n) <= 10000 ? quote(Number(n), form.elements.term.value) : null; }
function showQuote() {
  const q = currentQuote(), $ = (s) => form.querySelector(s); $('[data-quote-empty]').hidden = Boolean(q); $('[data-quote-full]').hidden = !q; if (!q) return;
  $('[data-q-plan]').textContent = q.custom ? q.tierName : `${q.tierName}, ${q.months === 1 ? 'month by month' : `${q.months} months`}`; $('[data-q-price]').textContent = q.custom ? 'We’ll quote' : money(q.monthly); $('[data-q-unit]').hidden = q.custom;
  $('[data-q-note]').textContent = q.custom ? 'For larger groups we price it with you. The early bird discount still applies.' : q.months === 1 ? `The live price will be ${money(q.live)}. Month by month, the early price covers your first month.` : `The live price will be ${money(q.live)}. You’d save ${money(q.saving)} over ${q.months} months. Before VAT.`;
}
if (kind === 'waitlist') { const t = params.get('term'), pick = t && [...form.elements.term].find((r) => r.value === t); if (pick) pick.checked = true; if (/^\d{1,5}$/.test(params.get('locations') || '')) form.elements.locations.value = params.get('locations'); showQuote(); form.addEventListener('input', showQuote); }
function fail(text, fields = {}) { let first = null; for (const [n, m] of Object.entries(fields)) { const i = mark(n, m); first ??= i; } summary.textContent = text; summary.hidden = false; (first || summary).focus(); }
form.addEventListener('input', (e) => { if (kind === 'waitlist') track('waitlist_start', {}, { single: true }); if (e.target.name) mark(e.target.name, ''); });
form.addEventListener('submit', async (e) => {
  e.preventDefault(); if (sending) return; summary.hidden = true; const errors = localErrors(); if (Object.keys(errors).length) return fail('Check the highlighted answers.', errors);
  const body = Object.fromEntries(new FormData(form)); body.form = kind; body.consent = form.elements.consent?.checked === true; body.elapsed = Math.round(performance.now() - began); body.attribution = attribution;
  sending = true; button.disabled = true; button.textContent = 'Sending…';
  try {
    const res = await fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok === true) {
      if (kind === 'waitlist') { let saved = true; try { sessionStorage.setItem('dt-registered', JSON.stringify({ q: currentQuote(), wouldPay: body.wouldPay || '' })); } catch { saved = false; } location.assign('/thank-you/' + (saved ? '' : '#registered')); return; }
      track('contact_submit'); form.hidden = true; const done = document.querySelector('[data-done]'); done.hidden = false; done.focus(); return;
    }
    fail(res.status === 429 ? "You’ve tried a few times in a row. Wait a minute, then send it again. Your answers are still here." : data.error || "We couldn’t send that. Your answers are still here, so please try again.", data.fields);
  } catch { fail("We couldn’t reach the server. Your answers are still here. Check your connection and try again."); }
  sending = false; button.disabled = false; button.textContent = button.dataset.label;
});
