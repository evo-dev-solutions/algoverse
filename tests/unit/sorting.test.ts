import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEARCHES, SORTS, TIM_RUN, binarySearch, linearSearch, timSort } from '../../src/sorting';
import { randomArray } from '../../src/rng';

const sizes = [0, 1, 2, 3, 5, 8, 13, 20];

test('every sort returns the native sorted array for many seeds and sizes', () => {
  for (const [name, sort] of Object.entries(SORTS)) {
    for (const n of sizes) {
      for (let seed = 1; seed <= 12; seed++) {
        const input = randomArray(n, seed);
        const last = sort(input).steps.at(-1);
        assert.ok(last, `${name} produced steps`);
        assert.deepEqual(
          last.values,
          [...input].sort((a, b) => a - b),
          `${name} n=${n} seed=${seed}`,
        );
        assert.equal(last.settled.length, n, `${name} settles every position`);
        assert.equal(last.action, 'done');
      }
    }
  }
});

test('in-place sorts keep the same multiset of values at every step', () => {
  // Merge sort is left out on purpose: it overwrites positions while its halves sit in a buffer,
  // so a snapshot in the middle of a merge is not a permutation. Its final state is checked above.
  const input = randomArray(12, 7);
  const expected = [...input].sort((a, b) => a - b);
  for (const sort of [SORTS.bubble, SORTS.insertion, SORTS.selection, SORTS.quick, SORTS.heap]) {
    for (const step of sort(input).steps) {
      assert.deepEqual(
        [...step.values].sort((a, b) => a - b),
        expected,
      );
    }
  }
});

test('the input array is not modified', () => {
  const input = randomArray(10, 3);
  const copy = [...input];
  for (const sort of Object.values(SORTS)) sort(input);
  assert.deepEqual(input, copy);
});

test('insertion sort does no swaps on sorted input', () => {
  const last = SORTS.insertion([1, 2, 3, 4, 5]).steps.at(-1);
  assert.equal(last?.swaps, 0);
  assert.equal(last?.comparisons, 4);
});

test('counters only grow along the trace', () => {
  for (const sort of Object.values(SORTS)) {
    let prev = { c: 0, s: 0 };
    for (const step of sort(randomArray(15, 5)).steps) {
      assert.ok(step.comparisons >= prev.c);
      assert.ok(step.swaps >= prev.s);
      prev = { c: step.comparisons, s: step.swaps };
    }
  }
});

test('linear search finds a value or reports a miss', () => {
  const values = [4, 9, 1, 7];
  assert.equal(linearSearch(values, 7).result, 3);
  assert.equal(linearSearch(values, 42).result, -1);
  assert.equal(linearSearch(values, 42).steps.at(-1)?.action, 'miss');
});

test('binary search agrees with linear search on sorted data', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const sorted = [...randomArray(25, seed)].sort((a, b) => a - b);
    for (const target of [...sorted, 0, 100]) {
      const b = binarySearch(sorted, target).result;
      const l = linearSearch(sorted, target).result;
      assert.equal(b === -1, l === -1, `target ${target}`);
      if (b !== -1) assert.equal(sorted[b], target);
    }
  }
});

test('binary search takes at most log2(n) + 1 comparisons', () => {
  const sorted = Array.from({ length: 64 }, (_, i) => i * 2);
  for (const target of [0, 63 * 2, 1, 40]) {
    const comparisons = binarySearch(sorted, target).steps.at(-1)?.comparisons ?? 0;
    assert.ok(comparisons <= 7, `target ${target} used ${comparisons}`);
  }
});

test('search registry exposes both searches', () => {
  assert.deepEqual(Object.keys(SEARCHES).sort(), ['binary', 'linear']);
});

test('bubble sort stops after one pass on sorted input', async () => {
  const { bubbleSort } = await import('../../src/sorting');
  const input = Array.from({ length: 20 }, (_, i) => i + 1);
  const last = bubbleSort(input).steps.at(-1);
  assert.equal(last?.comparisons, 19, 'one pass of n - 1 comparisons');
  assert.equal(last?.swaps, 0);
  assert.equal(last?.settled.length, 20, 'every position is settled after the early exit');
});

test('Timsort first sorts every run by insertion, then only merges', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const input = randomArray(5 + (seed % 20), seed);
    const steps = timSort(input).steps;
    const lastSwap = steps.findLastIndex((s) => s.action === 'swap');
    const firstWrite = steps.findIndex((s) => s.action === 'write');
    if (lastSwap >= 0 && firstWrite >= 0) assert.ok(lastSwap < firstWrite, `seed ${seed}: a swap after the merges began`);
    // When the merges start, each run of TIM_RUN values is already in order.
    const before = (firstWrite >= 0 ? steps[firstWrite - 1] : steps.at(-1))?.values ?? [];
    for (let lo = 0; lo < before.length; lo += TIM_RUN) {
      const run = before.slice(lo, lo + TIM_RUN);
      assert.deepEqual(
        run,
        [...run].sort((x, y) => x - y),
        `seed ${seed}: run at ${lo}`,
      );
    }
    // Swaps only ever happen inside one run.
    for (const s of steps.filter((x) => x.action === 'swap')) {
      const [i = 0, j = 0] = s.active;
      assert.equal(Math.floor(i / TIM_RUN), Math.floor(j / TIM_RUN), `seed ${seed}: swap across runs`);
    }
  }
});
