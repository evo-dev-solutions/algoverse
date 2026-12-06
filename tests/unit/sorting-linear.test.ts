import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LINEAR_SORTS, bucketSort, countingSort, radixSort } from '../../src/sorting-linear';
import { randomArray, mulberry32 } from '../../src/rng';

const sizes = [0, 1, 2, 3, 5, 8, 13, 40];

test('counting sort returns the native sorted array for many seeds and sizes', () => {
  for (const n of sizes) {
    for (let seed = 1; seed <= 12; seed++) {
      const input = randomArray(n, seed);
      const last = countingSort(input).steps.at(-1);
      assert.ok(last, `n=${n} seed=${seed}`);
      assert.deepEqual(
        last.values,
        [...input].sort((a, b) => a - b),
        `n=${n} seed=${seed}`,
      );
      assert.equal(last.action, 'done');
    }
  }
});

test('radix sort returns the native sorted array for many seeds and sizes', () => {
  for (const n of sizes) {
    for (let seed = 1; seed <= 12; seed++) {
      const input = randomArray(n, seed);
      const last = radixSort(input).steps.at(-1);
      assert.ok(last, `n=${n} seed=${seed}`);
      assert.deepEqual(
        last.values,
        [...input].sort((a, b) => a - b),
        `n=${n} seed=${seed}`,
      );
    }
  }
});

test('both sorts handle duplicates and already sorted input', () => {
  const cases = [
    [5, 5, 5, 5],
    [1, 2, 3, 4, 5],
    [9, 8, 7, 6, 5],
    [0, 0, 1, 1, 0],
  ];
  for (const input of cases) {
    const expected = [...input].sort((a, b) => a - b);
    assert.deepEqual(countingSort(input).steps.at(-1)?.values, expected);
    assert.deepEqual(radixSort(input).steps.at(-1)?.values, expected);
  }
});

test('radix sort handles large values with many digits', () => {
  const rnd = mulberry32(11);
  const input = Array.from({ length: 50 }, () => Math.floor(rnd() * 1_000_000_000));
  assert.deepEqual(
    radixSort(input).steps.at(-1)?.values,
    [...input].sort((a, b) => a - b),
  );
});

test('counting sort handles negative integers by offsetting the range', () => {
  const input = [3, -2, 0, -2, 7, -9];
  assert.deepEqual(
    countingSort(input).steps.at(-1)?.values,
    [...input].sort((a, b) => a - b),
  );
});

test('radix sort rejects negative and non-integer values', () => {
  assert.throws(() => radixSort([1, -1]), RangeError);
  assert.throws(() => radixSort([1.5]), RangeError);
});

test('linear sorts never compare two values, they only read each element', () => {
  const input = randomArray(20, 4);
  for (const [name, sort] of Object.entries(LINEAR_SORTS)) {
    const steps = sort(input).steps;
    for (const s of steps) {
      if (s.action === 'compare') assert.equal(s.active.length, 1, `${name} reads one element per compare step`);
    }
  }
});

test('the input array is not modified by either sort', () => {
  const input = [4, 1, 3, 1, 2];
  const copy = [...input];
  countingSort(input);
  radixSort(input);
  assert.deepEqual(input, copy);
});

test('every linear sort settles every position at the end', () => {
  const input = randomArray(15, 6);
  for (const sort of Object.values(LINEAR_SORTS)) {
    const last = sort(input).steps.at(-1);
    assert.equal(last?.settled.length, input.length);
  }
});

test('bucket sort returns the native sorted array for many seeds, sizes and bucket counts', () => {
  for (const n of sizes) {
    for (let seed = 1; seed <= 10; seed++) {
      for (const buckets of [1, 2, 5, 16]) {
        const input = randomArray(n, seed);
        const last = bucketSort(input, buckets).steps.at(-1);
        assert.deepEqual(
          last?.values,
          [...input].sort((a, b) => a - b),
          `n=${n} seed=${seed} buckets=${buckets}`,
        );
      }
    }
  }
});

test('bucket sort handles negatives, duplicates and a single repeated value', () => {
  const cases = [
    [3, -2, 0, -2, 7, -9],
    [4, 4, 4],
    [0, 1000000, -1000000, 5],
  ];
  for (const input of cases) {
    assert.deepEqual(
      bucketSort(input).steps.at(-1)?.values,
      [...input].sort((a, b) => a - b),
    );
  }
});

test('bucket sort rejects an invalid bucket count', () => {
  assert.throws(() => bucketSort([1, 2], 0), RangeError);
});
