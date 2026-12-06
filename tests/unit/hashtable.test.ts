import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChainedHashTable } from '../../src/hashtable';
import { mulberry32 } from '../../src/rng';

test('hash table agrees with a native Map over random insert, find and delete operations', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const rnd = mulberry32(seed);
    const table = new ChainedHashTable(4);
    const model = new Set<number>();
    for (let op = 0; op < 120; op++) {
      const key = Math.floor(rnd() * 60) - 10;
      const r = rnd();
      if (r < 0.5) {
        table.set(key);
        model.add(key);
      } else if (r < 0.8) {
        assert.equal(table.has(key), model.has(key), `find seed=${seed} op=${op}`);
      } else {
        assert.equal(table.delete(key), model.has(key), `delete seed=${seed} op=${op}`);
        model.delete(key);
      }
      assert.equal(table.count, model.size, `count seed=${seed} op=${op}`);
    }
    assert.deepEqual(
      [...table.keys()].sort((a, b) => a - b),
      [...model].sort((a, b) => a - b),
    );
  }
});

test('keys that share a bucket are chained, and every one is still findable', () => {
  const table = new ChainedHashTable(8);
  for (const k of [1, 9, 17]) table.set(k); // all hash to bucket 1
  assert.equal(table.has(9), true);
  assert.equal(table.has(25), false);
  const collisions = table.trace().steps.filter((s) => s.action === 'probe' && s.message.startsWith('Collision'));
  assert.ok(collisions.length >= 2);
});

test('inserting an existing key updates it instead of adding a second entry', () => {
  const table = new ChainedHashTable(8);
  table.set(5);
  table.set(5);
  assert.equal(table.count, 1);
  assert.deepEqual(table.keys(), [5]);
});

test('the table doubles when the load factor passes 0.75 and keeps all keys', () => {
  const table = new ChainedHashTable(4);
  for (let k = 0; k < 4; k++) table.set(k);
  const trace = table.trace();
  assert.ok(trace.steps.some((s) => s.action === 'resize'));
  assert.equal(trace.steps.at(-1)?.buckets.length, 8);
  assert.deepEqual(
    [...table.keys()].sort((a, b) => a - b),
    [0, 1, 2, 3],
  );
});

test('negative keys hash into range', () => {
  const table = new ChainedHashTable(5);
  table.set(-7);
  assert.equal(table.has(-7), true);
  for (const s of table.trace().steps) {
    for (const b of s.buckets) assert.ok(b.every((k) => typeof k === 'number'));
  }
});

test('the hash step shows key mod capacity', () => {
  const table = new ChainedHashTable(7);
  table.set(20);
  const hash = table.trace().steps.find((s) => s.action === 'hash');
  assert.equal(hash?.bucket, 6);
  assert.match(hash?.message ?? '', /20 mod 7 = 6/);
});

test('a non-positive capacity is rejected', () => {
  assert.throws(() => new ChainedHashTable(0), RangeError);
});
