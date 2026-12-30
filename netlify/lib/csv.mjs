import { SECTORS, YESNO, INVOICES, STATUSES, label } from '../../src/data/options.mjs';
import { isTarget } from '../../src/lib/payback.mjs';
const cols = [
  ['Registered', (l) => l.createdAt], ['Status', (l) => label(STATUSES, l.status)], ['First name', (l) => l.firstName], ['Last name', (l) => l.lastName], ['Job title', (l) => l.jobTitle], ['Company', (l) => l.company], ['Email', (l) => l.email],
  ['Sector', (l) => label(SECTORS, l.sector)], ['Locations', (l) => l.locations], ['Containers per location per month', (l) => l.containers], ['Fits target', (l) => (l.containers ? (isTarget(l) ? 'Yes' : 'No') : 'No volume given')], ['Supplier invoices', (l) => label(INVOICES, l.invoices)], ['Plan', (l) => l.quote?.tierName], ['Commitment (months)', (l) => l.quote?.months], ['Early bird price a month', (l) => l.quote?.monthly], ['Live price a month', (l) => l.quote?.live], ['Offer', (l) => l.offer], ['Would subscribe', (l) => label(YESNO, l.wouldPay)], ['Challenge', (l) => l.challenge], ['Notes', (l) => l.notes],
  ...['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'referrer'].map((k) => [k, (l) => l.attribution?.[k]]),
];
/* A leading =, +, -, @ or tab would run as a formula in Excel, so it is neutralised. */
const cell = (v) => { let s = v === null || v === undefined ? '' : String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (leads) => [cols.map(([h]) => h), ...leads.map((l) => cols.map(([, f]) => f(l)))].map((r) => r.map(cell).join(',')).join('\r\n');
