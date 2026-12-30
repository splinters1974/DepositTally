/* Pure calculation functions. No rounding happens here: round only for display. */
export const EXPOSURE_DEFAULTS = { locations: 20, containers: 5000, deposit: 0.2, borne: 100, unrecovered: 10 };

export const LIMITS = {
  locations: { min: 0, max: 10000, integer: true, label: 'Number of locations' },
  containers: { min: 0, max: 1000000, integer: true, label: 'Containers per location' },
  deposit: { min: 0, max: 1, label: 'Deposit value' },
  borne: { min: 0, max: 100, label: 'Share of deposits you bear' },
  unrecovered: { min: 0, max: 100, label: 'Unrecovered deposits' },
  found: { min: 0, max: 100, label: 'Share recovered' },
};

/** Parse one field. Returns { value } or { error }. */
export function parseField(name, raw) {
  const rule = LIMITS[name];
  const text = String(raw ?? '').replace(/[£,%\s]/g, '');
  if (text === '') return { error: `${rule.label}: enter a number.` };
  if (!/^-?\d*\.?\d+$/.test(text)) return { error: `${rule.label}: use numbers only.` };
  const value = Number(text);
  if (rule.integer && !Number.isInteger(value)) return { error: `${rule.label}: use a whole number.` };
  if (value < rule.min || value > rule.max) {
    return { error: `${rule.label}: enter a value from ${rule.min.toLocaleString('en-GB')} to ${rule.max.toLocaleString('en-GB')}.` };
  }
  return { value };
}

export function parseAll(names, raw) {
  const values = {}, errors = {};
  for (const n of names) {
    const r = parseField(n, raw[n]);
    if (r.error) errors[n] = r.error; else values[n] = r.value;
  }
  return { values, errors, ok: Object.keys(errors).length === 0 };
}

export function exposure({ locations, containers, deposit, borne, unrecovered }) {
  const annualContainers = locations * containers * 12;
  const annualDeposits = annualContainers * deposit;
  const annualBorne = annualDeposits * (borne / 100);
  const annualUnrecovered = annualBorne * (unrecovered / 100);
  return {
    annualContainers,
    monthlyDeposits: annualDeposits / 12,
    annualDeposits,
    monthlyBorne: annualBorne / 12,
    annualBorne,
    monthlyUnrecovered: annualUnrecovered / 12,
    annualUnrecovered,
  };
}

const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const gbp2 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
export const money = (n) => (Math.abs(n) < 100 && !Number.isInteger(n) ? gbp2.format(n) : gbp0.format(n));
export const count = (n) => Math.round(n).toLocaleString('en-GB');
export const pct = (n, dp = 1) => `${Number(n.toFixed(dp)).toLocaleString('en-GB')}%`;
