import { SECTORS, YESNO, INVOICES, STATUSES } from '../../src/data/options.mjs';
import { TERMS } from '../../src/lib/pricing.mjs';
const ids = (list) => list.map(([v]) => v);
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max + 1);
const EMAIL = /^[^\s@<>"(),:;]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export function attribution(raw) {
  const out = {};
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'referrer']) {
    const v = clean(raw?.[k], 120).slice(0, 120);
    if (v && !v.includes('@')) out[k] = v;
  }
  return out;
}

export function validateLead(b) {
  const errors = {}, v = {};
  const text = (k, label, max, required) => {
    v[k] = clean(b[k], max);
    if (required && !v[k]) errors[k] = `Enter your ${label}.`;
    else if (v[k].length > max) errors[k] = `Keep this under ${max} characters.`;
  };
  const choice = (k, list, required, message) => {
    v[k] = clean(b[k], 40);
    if (!v[k]) { if (required) errors[k] = message; } else if (!ids(list).includes(v[k])) errors[k] = message || 'Choose one of the options.';
  };
  text('firstName', 'first name', 60, true);
  text('lastName', 'last name', 60, true);
  text('company', 'company name', 120, true);
  text('email', 'business email', 160, true);
  v.email = v.email.toLowerCase();
  if (!errors.email && !EMAIL.test(v.email)) errors.email = 'Enter an email address like name@company.co.uk.';
  choice('sector', SECTORS, true, 'Choose your sector.');
  const n = clean(b.locations, 10).replace(/,/g, '');
  if (!/^\d+$/.test(n) || Number(n) < 2 || Number(n) > 10000) errors.locations = 'Enter 2 or more sites. For one site, our free spreadsheet will do the job.';
  else v.locations = Number(n);
  text('jobTitle', 'job title', 100, false);
  text('challenge', 'challenge', 1000, false);
  const c = clean(b.containers, 12).replace(/,/g, '');
  if (c === '') v.containers = null;
  else if (!/^\d+$/.test(c) || Number(c) > 1000000) errors.containers = 'Enter a whole number, or leave this blank.';
  else v.containers = Number(c);
  choice('term', TERMS.map((t) => [t.id]), true, 'Choose how long you want to commit for.'); choice('invoices', INVOICES); choice('wouldPay', YESNO);
  if (b.consent !== true) errors.consent = 'Tick the box so we can contact you about your early bird price.';
  return { errors, value: v, ok: Object.keys(errors).length === 0 };
}

export function validateContact(b) {
  const errors = {}, v = { name: clean(b.name, 100), email: clean(b.email, 160).toLowerCase(), company: clean(b.company, 120), message: clean(b.message, 3000) };
  if (!v.name || v.name.length > 100) errors.name = 'Enter your name.';
  if (!EMAIL.test(v.email) || v.email.length > 160) errors.email = 'Enter an email address like name@company.co.uk.';
  if (v.company.length > 120) errors.company = 'Keep this under 120 characters.';
  if (v.message.length < 10) errors.message = 'Tell us a little more, at least 10 characters.';
  else if (v.message.length > 3000) errors.message = 'Keep this under 3,000 characters.';
  return { errors, value: v, ok: Object.keys(errors).length === 0 };
}
export const isStatus = (s) => ids(STATUSES).includes(s);
export const cleanNotes = (s) => clean(s, 5000).slice(0, 5000);
