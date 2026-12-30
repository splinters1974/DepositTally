import test from 'node:test';
import assert from 'node:assert/strict';
import { exposure, parseField, parseAll, EXPOSURE_DEFAULTS, money } from '../../src/lib/calc.mjs';
import { sites, totals } from '../../src/data/concept.mjs';
import { payback, perDay, verdict, PAYBACK_DEFAULTS } from '../../src/lib/payback.mjs';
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
test('payback, worked by hand', () => {
  // 15 hotels, 3,000 each: 540,000 containers = £108,000. 10% = £10,800, half = £5,400. £216*12 = £2,592. Net £2,808. Live £289*12 = £3,468, net £1,932
  const r = payback(PAYBACK_DEFAULTS); near(r.deposits, 108000); near(r.lost, 10800); near(r.recovered, 5400); near(r.cost, 2592); near(r.net, 2808); near(r.netLive, 1932); near(r.shareNeeded, 2.4);
  near(r.perSiteDay, 2592 / 0.2 / 15 / 365); assert.equal(perDay(r.perSiteDay), '2.4'); assert.match(verdict(r), /pay for itself, at both/);
});
test('payback is honest when it does not pay', () => {
  const pubs = payback({ ...PAYBACK_DEFAULTS, containers: 1200 }); near(pubs.net, 2160 - 2592); assert.match(verdict(pubs), /wouldn.t pay/);
  const one = payback({ ...PAYBACK_DEFAULTS, locations: 1, containers: 500 }); assert.equal(one.possible, false); assert.match(verdict(one), /free spreadsheet/);
  const thin = payback({ ...PAYBACK_DEFAULTS, containers: 1700 }); assert.ok(thin.net > 0 && thin.netLive < 0); assert.match(verdict(thin), /not at the live price/);
  assert.equal(payback({ ...PAYBACK_DEFAULTS, containers: 0 }).shareNeeded, null); assert.equal(payback({ ...PAYBACK_DEFAULTS, locations: 40 }).custom, true); assert.equal(payback({ ...PAYBACK_DEFAULTS, locations: 0 }), null); assert.equal(perDay(2.01), '2.1');
});
test('concept dashboard adds up', () => {
  near(totals.paid, totals.back + totals.pending + totals.unexplained);
  for (const s of sites) assert.ok(s.gap >= 0);
});
test('plan bands have no holes', () => { assert.deepEqual([1, 2, 5, 6, 25].map((n) => tierFor(n).id), ['single', 'small', 'small', 'large', 'large']); assert.equal(tierFor(26), null); });
test('every early bird price is at least 25% off, and longer always costs less', () => {
  assert.equal(EARLY_BIRD, 0.25);
  for (const p of TIERS) { let lastLive = Infinity, lastEarly = Infinity; for (const t of TERMS) { const l = p.live[t.id], e = early(l); assert.ok(e <= l * 0.75, `${p.id} ${t.id}`); assert.ok(l < lastLive && e < lastEarly, `${p.id} ${t.id} is not cheaper`); lastLive = l; lastEarly = e; } }
});
test('quotes, worked by hand', () => {
  // Small Group, 12 months: live 89, 75% = 66.75, rounded down 66. 66*12 = 792. (89-66)*12 = 276
  assert.deepEqual(quote(4, '12'), { tier: 'small', tierName: 'Small Group', term: '12', months: 12, monthly: 66, live: 89, total: 792, saving: 276, custom: false });
  assert.equal(quote(10, '24').monthly, 149); assert.equal(quote(11, '1').live, 264); assert.equal(quote(15, '1').live, 324); assert.equal(quote(25, '1').live, 474); assert.equal(quote(25, '1').monthly, 355); assert.equal(quote(25, '12').live, 419); assert.equal(quote(25, '12').monthly, 314);
  for (const t of TERMS) for (let n = 2; n <= 25; n++) { const a = quote(n - 1, t.id), b = quote(n, t.id); assert.ok(b.live >= a.live, `${n} sites cost less than ${n - 1}`); assert.ok(b.monthly <= b.live * 0.75); }
  assert.ok(quote(25, '1').live < 499); assert.equal(quote(26, '24').custom, true); assert.equal(quote(3, '9'), null); assert.equal(quote(0, '12'), null);
});
test('money formatting', () => { assert.equal(money(24000), '£24,000'); assert.equal(money(0.2), '£0.20'); assert.equal(money(-888), '-£888'); });
