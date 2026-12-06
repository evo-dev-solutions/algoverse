import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoCount, runDemo } from '../../src/structure-demo';

const values = [12, 40, 7, 88, 31, 5, 64, 19];

test('every scripted demo ends with a done step', () => {
  for (const kind of ['stack', 'queue', 'list', 'hash', 'pq', 'open', 'bst'] as const) {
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
  for (const kind of ['stack', 'queue', 'list', 'hash', 'pq', 'open', 'bst'] as const) {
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

test('open addressing demo collides, leaves a tombstone and still finds the key behind it', () => {
  const steps = runDemo('open', values, 40);
  // 12 and 20 share home slot 4 (mod 8); 40 goes to 0 and 7 to 7. Deleting 12 leaves a tombstone in slot 4.
  assert.ok(
    steps.some((s) => s.action === 'probe' && /collision/.test(s.message)),
    'a collision is recorded',
  );
  assert.ok(
    steps.some((s) => s.action === 'find' && s.message.includes('20')),
    '20 is found past the tombstone',
  );
  const last = steps.at(-1);
  assert.equal(last?.dead?.[4], true, 'slot 4 holds a tombstone');
  assert.equal(last && demoCount('open', last), 3);
  const live = (last?.items ?? []).filter((v, i) => v !== null && last?.dead?.[i] !== true);
  assert.deepEqual(
    [...live].sort((a, b) => (a ?? 0) - (b ?? 0)),
    [7, 20, 40],
  );
});

test('binary search tree demo replaces the deleted root with its in-order successor', () => {
  const steps = runDemo('bst', values, 40);
  // Inserts 12, 40, 7, 88, 31, 5, 64. Deleting the root 12 (two children) promotes its successor 31.
  const last = steps.at(-1);
  assert.equal(last?.tree?.value, 31);
  const visits = steps.filter((s) => s.action === 'visit').map((s) => s.focus);
  assert.deepEqual(visits, [5, 7, 31, 40, 64, 88], 'the in-order walk is sorted');
  assert.equal(last && demoCount('bst', last), 6);
});

test('demoCount counts live values for every structure', () => {
  assert.equal(demoCount('stack', runDemo('stack', values, 40).at(-1)!), 3);
  assert.equal(demoCount('queue', runDemo('queue', values, 40).at(-1)!), 4);
  assert.equal(demoCount('list', runDemo('list', values, 40).at(-1)!), 5);
  assert.equal(demoCount('pq', runDemo('pq', values, 40).at(-1)!), 5);
  assert.equal(demoCount('hash', runDemo('hash', values, 40).at(-1)!), 7);
});
