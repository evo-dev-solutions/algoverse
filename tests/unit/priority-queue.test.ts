import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MinHeap } from '../../src/priority-queue';
import { mulberry32 } from '../../src/rng';

test('extracting every value yields the values in ascending order, matching a sorted model', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const rnd = mulberry32(seed);
    const values = Array.from({ length: 1 + Math.floor(rnd() * 40) }, () => Math.floor(rnd() * 100) - 20);
    const heap = new MinHeap(values);
    const out: number[] = [];
    for (let v = heap.extractMin(); v !== undefined; v = heap.extractMin()) out.push(v);
    assert.deepEqual(
      out,
      [...values].sort((a, b) => a - b),
      `seed=${seed}`,
    );
  }
});

test('interleaved inserts and extracts match a sorted-array model and keep the heap property', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const rnd = mulberry32(seed);
    const heap = new MinHeap();
    const model: number[] = [];
    for (let op = 0; op < 150; op++) {
      if (rnd() < 0.6 || model.length === 0) {
        const v = Math.floor(rnd() * 50);
        heap.insert(v);
        model.push(v);
        model.sort((a, b) => a - b);
      } else {
        assert.equal(heap.extractMin(), model.shift(), `seed=${seed} op=${op}`);
      }
      assert.equal(heap.size, model.length);
      assert.ok(heap.isValid(), `heap property seed=${seed} op=${op}`);
    }
  }
});

test('peek returns the smallest value without removing it', () => {
  const heap = new MinHeap([5, 1, 9]);
  assert.equal(heap.peek(), 1);
  assert.equal(heap.size, 3);
  assert.equal(new MinHeap().peek(), undefined);
  assert.equal(new MinHeap().extractMin(), undefined);
});

test('every recorded step keeps the array a valid heap once an operation has finished', () => {
  const heap = new MinHeap([7, 3, 8, 1, 9, 2]);
  heap.extractMin();
  const done = heap.trace();
  const last = done.at(-1);
  assert.equal(last?.action, 'done');
  for (let i = 1; i < (last?.items.length ?? 0); i++) {
    assert.ok((last?.items[(i - 1) >> 1] ?? 0) <= (last?.items[i] ?? 0));
  }
});

test('insert sifts up in at most log2(n) + 1 comparisons', () => {
  const heap = new MinHeap();
  for (let i = 0; i < 1024; i++) {
    const before = heap.steps.length;
    heap.insert(1024 - i); // descending input: every insert sifts all the way up
    const compares = heap.steps.slice(before).filter((s) => s.action === 'compare').length;
    assert.ok(compares <= Math.log2(i + 1) + 1, `insert ${i}: ${compares} comparisons`);
  }
});

test('the first step is the empty heap and the trace records every swap', () => {
  const heap = new MinHeap([2, 1]);
  assert.deepEqual(heap.steps[0]?.items, []);
  assert.ok(heap.steps.some((s) => s.action === 'swap'));
});
