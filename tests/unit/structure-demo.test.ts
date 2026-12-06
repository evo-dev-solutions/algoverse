import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runDemo } from '../../src/structure-demo';

const values = [12, 40, 7, 88, 31, 5, 64, 19];

test('every scripted demo ends with a done step', () => {
  for (const kind of ['stack', 'queue', 'list', 'hash', 'pq'] as const) {
    const steps = runDemo(kind, values, 40);
    assert.ok(steps.length > 2, kind);
    assert.equal(steps.at(-1)?.action, 'done', kind);
  }
});

test('stack demo ends with the expected contents, bottom to top', () => {
  // pushes 12, 40, 7, 88; pops twice (leaves 12, 40); pushes 40; the peek does not change contents.
  assert.deepEqual(runDemo('stack', values, 40).at(-1)?.items, [12, 40, 40]);
});

test('queue demo rejects the overflowing enqueue and wraps around', () => {
  const steps = runDemo('queue', values, 40);
  assert.ok(steps.some((s) => s.action === 'error' && s.message.startsWith('Overflow')));
  // Physical slots: 31 and 5 reuse slots 0 and 1, freed by the two dequeues. FIFO order is 7, 88, 31, 5.
  const last = steps.at(-1);
  assert.deepEqual(last?.items, [31, 5, 7, 88]);
  assert.equal(last?.pointers.FRONT, 2);
  assert.equal(last?.pointers.REAR, 1);
});

test('list demo inserts at head and tail, then deletes', () => {
  // tail inserts 12, 40, 7, 88, 31; head insert 40; delete 7 (values[2]).
  assert.deepEqual(runDemo('list', values, 40).at(-1)?.items, [40, 12, 40, 88, 31]);
});

test('hash demo keeps every key except the deleted one', () => {
  const steps = runDemo('hash', values, 40);
  const last = steps.at(-1);
  assert.ok(last?.buckets);
  const keys = (last?.buckets ?? []).flat().sort((a, b) => a - b);
  // eight keys set (with 40 already among them); values[1] = 40 is deleted, so 7 remain.
  assert.deepEqual(keys, [5, 7, 12, 19, 31, 64, 88]);
  assert.ok(steps.some((s) => s.action === 'resize'));
});

test('a short data set still produces a valid run', () => {
  for (const kind of ['stack', 'queue', 'list', 'hash', 'pq'] as const) {
    assert.equal(runDemo(kind, [3, 1, 2, 4, 5], 9).at(-1)?.action, 'done', kind);
  }
});

test('priority queue demo ends with a valid heap that holds the remaining values', () => {
  const last = runDemo('pq', values, 40).at(-1);
  const items = last?.items ?? [];
  // Values 12, 40, 7, 88, 31, 5 go in; 5 comes out; target 40 goes in; then 7 comes out.
  // What remains is 12, 31, 40, 40, 88.
  assert.deepEqual(
    [...items].sort((a, b) => (a ?? 0) - (b ?? 0)),
    [12, 31, 40, 40, 88],
  );
  for (let i = 1; i < items.length; i++) {
    assert.ok((items[(i - 1) >> 1] ?? 0) <= (items[i] ?? 0), `heap order at ${i}`);
  }
});
