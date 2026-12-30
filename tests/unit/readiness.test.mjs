import test from 'node:test';
import assert from 'node:assert/strict';
import { assess, questions } from '../../src/lib/readiness.mjs';
const good = { type: 'hotel', size: '25', nations: ['england'], volume: 'high', suppliers: 'yes', service: 'onsite', charging: 'no-charge', systems: 'yes', collection: 'efc', reconcile: 'yes' };
test('fully prepared business', () => { const r = assess(good); assert.equal(r.ready, 6); assert.equal(r.gaps, 0); });
test('unprepared business gets first-priority actions first', () => {
  const r = assess({ ...good, volume: 'unknown', suppliers: 'no', charging: 'undecided', systems: 'no', collection: 'undecided', reconcile: 'no' });
  assert.equal(r.gaps, 6); assert.equal(r.actions[0].priority, 1);
});
test('Scotland cannot use return points', () => {
  const r = assess({ ...good, nations: ['scotland'], collection: 'return-point' });
  assert.equal(r.areas.find((x) => x.name === 'Collection').state, 'gap');
  assert.ok(r.notes.some((n) => n.nation === 'Scotland'));
  assert.equal(assess({ ...good, collection: 'return-point' }).areas.find((x) => x.name === 'Collection').state, 'ready');
});
test('every combination of single answers runs', () => {
  for (const q of questions) for (const [v] of q.options) assert.ok(assess({ ...good, [q.id]: q.multi ? [v] : v }).actions.length);
});
