import test from 'node:test';
import assert from 'node:assert/strict';
import { exposure, roi, parseField, parseAll, EXPOSURE_DEFAULTS, money } from '../../src/lib/calc.mjs';
import { sites, totals } from '../../src/data/concept.mjs';
import { quote, tierFor, TIERS, TERMS, early, EARLY_BIRD } from '../../src/lib/pricing.mjs';
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);

test('brief example: 20 sites, 5,000 containers, 10% unrecovered', () => {
  const r = exposure(EXPOSURE_DEFAULTS);
  assert.equal(r.annualContainers, 1200000);
  near(r.annualDeposits, 240000); near(r.monthlyDeposits, 20000);
  near(r.annualUnrecovered, 24000); near(r.monthlyUnrecovered, 2000);
});
test('hand-worked example: 7 sites, 1,250 containers, 60% borne, 4% unrecovered', () => {
  // 7*1250=8750 a month; *12=105,000; *0.2=21,000; *0.6=12,600; *0.04=504
  const r = exposure({ locations: 7, containers: 1250, deposit: 0.2, borne: 60, unrecovered: 4 });
  assert.equal(r.annualContainers, 105000); near(r.annualDeposits, 21000); near(r.annualBorne, 12600); near(r.annualUnrecovered, 504);
});
test('zero values give zero, not NaN', () => {
  for (const k of Object.keys(EXPOSURE_DEFAULTS)) {
    const r = exposure({ ...EXPOSURE_DEFAULTS, [k]: 0 });
    assert.equal(r.annualUnrecovered, 0); assert.ok(Object.values(r).every(Number.isFinite));
  }
});
test('extreme values stay finite', () => {
  const r = exposure({ locations: 10000, containers: 1000000, deposit: 1, borne: 100, unrecovered: 100 });
  assert.equal(r.annualUnrecovered, 120000000000);
});
test('invalid input is rejected', () => {
  for (const bad of ['', 'abc', '-1', '1.5', '10001', '1e5', null, '--2']) assert.ok(parseField('locations', bad).error, String(bad));
  assert.equal(parseField('containers', '5,000').value, 5000);
  assert.equal(parseField('deposit', '£0.20').value, 0.2);
  assert.ok(parseField('unrecovered', '101').error);
  assert.equal(parseAll(['locations', 'deposit'], { locations: 'x', deposit: '.2' }).ok, false);
});
test('ROI hand-worked: £240,000, 10%, 2 points, £249', () => {
  // 240,000*2% = 4,800; 249*12 = 2,988; net 1,812; 1,812/2,988 = 60.643%; break-even 2,988/240,000 = 1.245 points
  const r = roi({ deposits: 240000, unrecovered: 10, improvement: 2, monthly: 249 });
  near(r.additional, 4800); near(r.annualCost, 2988); near(r.net, 1812);
  assert.equal(r.returnPct.toFixed(3), '60.643'); near(r.breakEvenPoints, 1.245);
});
test('ROI can be negative and caps improvement at the shortfall', () => {
  const r = roi({ deposits: 10000, unrecovered: 3, improvement: 8, monthly: 99 });
  assert.equal(r.capped, true); near(r.additional, 300); near(r.net, -888); assert.equal(r.breakEvenPossible, false);
});
test('ROI handles free subscription and zero deposits', () => {
  assert.equal(roi({ deposits: 1, unrecovered: 1, improvement: 1, monthly: 0 }).returnPct, null);
  assert.equal(roi({ deposits: 0, unrecovered: 1, improvement: 1, monthly: 29 }).breakEvenPoints, null);
});
test('concept dashboard adds up', () => {
  near(totals.paid, totals.back + totals.pending + totals.unexplained);
  for (const s of sites) assert.ok(s.gap >= 0);
});
test('plan bands have no holes', () => { assert.deepEqual([1, 2, 5, 6, 25].map((n) => tierFor(n).id), ['essential', 'business', 'business', 'professional', 'professional']); assert.equal(tierFor(26), null); });
test('every early bird price is at least 25% off, and longer always costs less', () => {
  assert.equal(EARLY_BIRD, 0.25);
  for (const p of TIERS) { let lastLive = Infinity, lastEarly = Infinity; for (const t of TERMS) { const l = p.live[t.id], e = early(l); assert.ok(e <= l * 0.75, `${p.id} ${t.id}`); assert.ok(l < lastLive && e < lastEarly, `${p.id} ${t.id} is not cheaper`); lastLive = l; lastEarly = e; } }
});
test('quotes, worked by hand', () => {
  // Business, 12 months: live 89, 75% = 66.75, rounded down 66. 66*12 = 792. (89-66)*12 = 276
  assert.deepEqual(quote(4, '12'), { tier: 'business', tierName: 'Business', term: '12', months: 12, monthly: 66, live: 89, total: 792, saving: 276, custom: false });
  assert.equal(quote(10, '24').monthly, 149); assert.equal(quote(11, '1').live, 264); assert.equal(quote(15, '1').live, 324); assert.equal(quote(25, '1').live, 474); assert.equal(quote(25, '1').monthly, 355); assert.equal(quote(25, '12').live, 419); assert.equal(quote(25, '12').monthly, 314);
  for (const t of TERMS) for (let n = 2; n <= 25; n++) { const a = quote(n - 1, t.id), b = quote(n, t.id); assert.ok(b.live >= a.live, `${n} sites cost less than ${n - 1}`); assert.ok(b.monthly <= b.live * 0.75); }
  assert.ok(quote(25, '1').live < 499); assert.equal(quote(26, '24').custom, true); assert.equal(quote(3, '9'), null); assert.equal(quote(0, '12'), null);
});
test('money formatting', () => { assert.equal(money(24000), '£24,000'); assert.equal(money(0.2), '£0.20'); assert.equal(money(-888), '-£888'); });
