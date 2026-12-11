import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestWindow, bestWindowBrute, pairSum, pairSumBrute } from '../../src/two-pointers';
import { randomArray } from '../../src/rng';

test('two pointers find a pair exactly when one exists, the same leftmost one as trying every pair', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const values = randomArray(2 + (seed % 15), seed, 30).sort((a, b) => a - b);
    const target = 2 + (seed % 50);
    assert.equal(pairSum(values, target).result, pairSumBrute(values, target), `${target} in ${values.join(',')}`);
  }
});

test('each look rules out one value: at most n − 1 looks, and the pointers only move inwards', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const values = randomArray(12, seed).sort((a, b) => a - b);
    const steps = pairSum(values, 1000).steps; // too big for any pair: the left pointer walks all the way
    const looks = steps.filter((s) => s.action === 'compare');
    assert.ok(looks.length <= values.length - 1);
    let [lo, hi] = [0, values.length - 1];
    for (const s of looks) {
      const [l = -1, h = -1] = s.active;
      assert.ok(l >= lo && h <= hi && l < h, `seed ${seed}: the pointers moved back`);
      [lo, hi] = [l, h];
    }
    assert.equal(steps.at(-1)?.action, 'miss');
    assert.equal(steps.at(-1)?.say?.key, 'tr_tp_miss');
  }
});

test('every look and the end are captioned with their values', () => {
  const steps = pairSum([1, 3, 4, 6, 8, 11], 10).steps;
  assert.deepEqual(
    steps.slice(1).map((s) => s.say?.key),
    ['tr_tp_more', 'tr_tp_less', 'tr_tp_more', 'tr_tp_less', 'tr_tp_found'],
  );
  assert.deepEqual(steps.at(-1)?.say?.vars, { x: 4, y: 6, t: 10 });
  assert.deepEqual(steps.at(-1)?.active, [2, 3]);
});

test('the sliding window finds the same best window as summing every window again', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const values = randomArray(1 + (seed % 14), seed, 30);
    const k = 1 + (seed % 6);
    assert.equal(bestWindow(values, k).result, bestWindowBrute(values, k), `${k} in ${values.join(',')}`);
  }
  assert.equal(bestWindow([], 3).result, -1);
  assert.equal(bestWindow([5, 1], 9).result, 0, 'a width above n takes all the values');
});

test('each slide looks at exactly k values, and the end shows the best window and its sum', () => {
  const steps = bestWindow([4, 2, 7, 1, 8, 3], 3).steps;
  const slides = steps.filter((s) => s.tag === 'better' || s.tag === 'worse');
  assert.equal(slides.length, 3);
  for (const s of slides) assert.equal(s.active.length, 3);
  assert.deepEqual(
    slides.map((s) => s.say?.key),
    ['tr_sw_worse', 'tr_sw_better', 'tr_sw_worse'],
  );
  assert.deepEqual(steps.at(-1)?.active, [2, 3, 4]);
  assert.deepEqual(steps.at(-1)?.say?.vars, { k: 3, s: 16, list: '7 + 1 + 8' });
});
