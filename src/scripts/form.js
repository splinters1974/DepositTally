import { track } from './track.js';
const form = document.querySelector('[data-form]'), kind = form.dataset.form; const summary = form.querySelector('[data-summary]'), button = form.querySelector('[type=submit]'); const began = performance.now(); let sending = false;
const params = new URLSearchParams(location.search);
const attribution = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].filter((k) => params.get(k)).map((k) => [k, params.get(k)]));
try { const r = document.referrer && new URL(document.referrer); if (r && r.host !== location.host) attribution.referrer = r.hostname; } catch { /* no referrer */ }
const holder = (name) => { const f = form.elements[name]; const n = f instanceof RadioNodeList ? f[0] : f; return n && { input: n, err: n.closest('.field, fieldset')?.querySelector('.err') }; };
function mark(name, message) { const h = holder(name); if (!h) return null; if (h.err) { h.err.textContent = message; h.err.id ||= `${name}-err`; } if (message) { h.input.setAttribute('aria-invalid', 'true'); const d = new Set((h.input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)); d.add(`${name}-err`); h.input.setAttribute('aria-describedby', [...d].join(' ')); } else h.input.removeAttribute('aria-invalid'); return h.input; }
const messages = { firstName: 'Enter your first name.', lastName: 'Enter your last name.', name: 'Enter your name.', company: 'Enter your company name.', email: 'Enter an email address like name@company.co.uk.', sector: 'Choose your sector.', locations: 'Enter the number of locations, from 1 to 10,000.', message: 'Tell us a little more, at least 10 characters.', consent: 'Tick the box so we can contact you about early access.' };
function localErrors() { const e = {}; for (const f of form.querySelectorAll('[required]')) { const v = f.type === 'checkbox' ? f.checked : f.value.trim(); if (!v || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) || (f.name === 'locations' && !/^[\d,]+$/.test(v)) || (f.name === 'message' && v.length < 10)) e[f.name] = messages[f.name]; } return e; }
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
      if (kind === 'waitlist') { let saved = true; try { sessionStorage.setItem('dt-registered', JSON.stringify({ pilot: body.pilot || '' })); } catch { saved = false; } location.assign('/thank-you/' + (saved ? '' : '#registered')); return; }
      track('contact_submit'); form.hidden = true; const done = document.querySelector('[data-done]'); done.hidden = false; done.focus(); return;
    }
    fail(res.status === 429 ? "You’ve tried a few times in a row. Wait a minute, then send it again. Your answers are still here." : data.error || "We couldn’t send that. Your answers are still here, so please try again.", data.fields);
  } catch { fail("We couldn’t reach the server. Your answers are still here. Check your connection and try again."); }
  sending = false; button.disabled = false; button.textContent = button.dataset.label;
});
