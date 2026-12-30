import test from 'node:test';
import assert from 'node:assert/strict';
import { exposure, parseField, parseAll, EXPOSURE_DEFAULTS, money } from '../../src/lib/calc.mjs';
import { sites, totals } from '../../src/data/concept.mjs';
import { payback, perDay, verdict, PAYBACK_DEFAULTS, TARGET, isTarget } from '../../src/lib/payback.mjs';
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
  // 15 hotels, 3,000 each: 540,000 containers = £108,000. 10% = £10,800, half = £5,400. £198*12 = £2,376. Net £3,024. Live £264*12 = £3,168, net £2,232
  const r = payback(PAYBACK_DEFAULTS); near(r.deposits, 108000); near(r.lost, 10800); near(r.recovered, 5400); near(r.cost, 2376); near(r.net, 3024); near(r.netLive, 2232); near(r.shareNeeded, 2.2);
  near(r.perSiteDay, 2376 / 0.2 / 15 / 365); assert.equal(perDay(r.perSiteDay), '2.2'); assert.match(verdict(r), /pay for itself, at both/);
});
test('payback is honest when it does not pay', () => {
  const pubs = payback({ ...PAYBACK_DEFAULTS, containers: 1200 }); near(pubs.net, 2160 - 2376); assert.match(verdict(pubs), /wouldn.t pay/);
  const one = payback({ ...PAYBACK_DEFAULTS, locations: 2, containers: 500 }); assert.equal(one.possible, false); assert.match(verdict(one), /free spreadsheet/);
  const thin = payback({ ...PAYBACK_DEFAULTS, containers: 1700 }); assert.ok(thin.net > 0 && thin.netLive < 0); assert.match(verdict(thin), /not at the live price/);
  assert.equal(payback({ ...PAYBACK_DEFAULTS, containers: 0 }).shareNeeded, null); assert.equal(payback({ ...PAYBACK_DEFAULTS, locations: 40 }).custom, true); assert.equal(payback({ ...PAYBACK_DEFAULTS, locations: 1 }), null); assert.equal(perDay(2.01), '2.1');
});
test('the target group pays back at both prices, at every size we price', () => {
  for (let n = TARGET.sites; n <= 25; n++) { const r = payback({ ...PAYBACK_DEFAULTS, locations: n, containers: TARGET.containers }); assert.ok(r.net > 0 && r.netLive > 0, `${n} sites`); }
  assert.ok(isTarget({ locations: 5, containers: 2000 })); assert.ok(!isTarget({ locations: 40, containers: 1200 })); assert.ok(!isTarget({ locations: 4, containers: 9000 })); assert.ok(!isTarget({ locations: 9, containers: null }));
});
test('concept dashboard adds up', () => {
  near(totals.paid, totals.back + totals.pending + totals.unexplained);
  for (const s of sites) assert.ok(s.gap >= 0);
});
test('plan bands have no holes', () => { assert.deepEqual([2, 5, 6, 25].map((n) => tierFor(n).id), ['small', 'small', 'large', 'large']); assert.equal(tierFor(1), null); assert.equal(tierFor(26), null); });
test('every early bird price is at least 25% off, and longer always costs less', () => {
  assert.equal(EARLY_BIRD, 0.25);
  for (const p of TIERS) { let lastLive = Infinity, lastEarly = Infinity; for (const t of TERMS) { const l = p.live[t.id], e = early(l); assert.ok(e <= l * 0.75, `${p.id} ${t.id}`); assert.ok(l < lastLive && e < lastEarly, `${p.id} ${t.id} is not cheaper`); lastLive = l; lastEarly = e; } }
});
test('quotes, worked by hand', () => {
  // 4 sites, 12 months: live 26 + 3*17 = 77, 75% = 57.75, rounded down 57. 57*12 = 684. (77-57)*12 = 240
  assert.deepEqual(quote(4, '12'), { tier: 'small', tierName: 'Small Group', term: '12', months: 12, monthly: 57, live: 77, total: 684, saving: 240, custom: false });
  assert.equal(quote(1, '12'), null); assert.equal(quote(6, '12').monthly, 83); assert.equal(quote(10, '24').monthly, 118); assert.equal(quote(15, '12').live, 264); assert.equal(quote(25, '1').live, 485); assert.equal(quote(25, '1').monthly, 363); assert.equal(quote(25, '12').live, 434); assert.equal(quote(25, '12').monthly, 325);
  for (const t of TERMS) for (let n = 3; n <= 25; n++) { const a = quote(n - 1, t.id), b = quote(n, t.id); assert.ok(b.live > a.live && b.monthly > a.monthly, `${n} sites cost less than ${n - 1}`); assert.ok(b.live / n < a.live / (n - 1), `${n} sites cost more each`); assert.ok(b.monthly <= b.live * 0.75); }
  assert.ok(quote(25, '1').live < 499); assert.equal(quote(26, '24').custom, true); assert.equal(quote(3, '9'), null); assert.equal(quote(0, '12'), null);
});
test('money formatting', () => { assert.equal(money(24000), '£24,000'); assert.equal(money(0.2), '£0.20'); assert.equal(money(-888), '-£888'); });
