import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OpenHashTable } from '../../src/hashtable-open';
import { mulberry32 } from '../../src/rng';

test('open addressing agrees with a native Set over random set, has and delete operations', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const rnd = mulberry32(seed);
    const table = new OpenHashTable(4);
    const model = new Set<number>();
    for (let op = 0; op < 200; op++) {
      const key = Math.floor(rnd() * 40) - 8;
      const r = rnd();
      if (r < 0.45) {
        table.set(key);
        model.add(key);
      } else if (r < 0.75) {
        assert.equal(table.has(key), model.has(key), `has seed=${seed} op=${op}`);
      } else {
        assert.equal(table.delete(key), model.has(key), `delete seed=${seed} op=${op}`);
        model.delete(key);
      }
      assert.equal(table.size, model.size, `size seed=${seed} op=${op}`);
    }
    assert.deepEqual(
      [...table.keys()].sort((a, b) => a - b),
      [...model].sort((a, b) => a - b),
    );
  }
});

test('keys stay findable after a deletion in the middle of their probe run', () => {
  const table = new OpenHashTable(8);
  // 1, 9 and 17 all have home slot 1; 9 and 17 sit after 1.
  for (const k of [1, 9, 17]) table.set(k);
  assert.equal(table.delete(9), true);
  assert.equal(table.has(17), true, 'the tombstone keeps the chain unbroken');
});

test('a key placed after a tombstone reuses that slot', () => {
  const table = new OpenHashTable(8);
  for (const k of [1, 9]) table.set(k);
  table.delete(1);
  table.set(17); // home slot 1 is a tombstone
  const last = table.trace().at(-2);
  assert.match(last?.message ?? '', /tombstone/);
});

test('the table doubles past half full and drops its tombstones', () => {
  const table = new OpenHashTable(4);
  for (let k = 0; k < 3; k++) table.set(k);
  const resize = table.trace().find((s) => s.action === 'resize');
  assert.ok(resize);
  const last = table.trace().at(-1);
  assert.equal(last?.slots.length, 8);
  assert.ok(last?.tombstones.every((d) => d === false));
});

test('missing keys are reported and deleting a missing key changes nothing', () => {
  const table = new OpenHashTable(8);
  table.set(3);
  assert.equal(table.has(11), false);
  assert.equal(table.delete(11), false);
  assert.deepEqual(table.keys(), [3]);
});

test('a non-positive capacity is rejected', () => {
  assert.throws(() => new OpenHashTable(0), RangeError);
});
