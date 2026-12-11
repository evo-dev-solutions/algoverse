import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADVANCED_SEARCHES, lowerBound } from '../../src/search-advanced';
import { mulberry32 } from '../../src/rng';

/** Sorted, distinct values: the expected index is unique. */
function distinctSorted(n: number, seed: number): number[] {
  const rnd = mulberry32(seed);
  const out: number[] = [];
  let v = 0;
  for (let i = 0; i < n; i++) {
    v += 1 + Math.floor(rnd() * 5);
    out.push(v);
  }
  return out;
}

test('every advanced search finds each present value at its only index', () => {
  for (const [name, search] of Object.entries(ADVANCED_SEARCHES)) {
    for (const n of [0, 1, 2, 3, 7, 16, 50, 200]) {
      for (let seed = 1; seed <= 6; seed++) {
        const values = distinctSorted(n, seed);
        for (let i = 0; i < n; i++) {
          const t = search(values, values[i] as number);
          assert.equal(t.result, i, `${name} n=${n} seed=${seed} index=${i}`);
        }
      }
    }
  }
});

test('every advanced search reports a miss for values outside or between entries', () => {
  for (const [name, search] of Object.entries(ADVANCED_SEARCHES)) {
    for (const n of [0, 1, 5, 40]) {
      const values = distinctSorted(n, 3);
      const probes = [-100, 0, 1000000];
      for (const v of values) probes.push(v - 1, v + 1);
      for (const t of probes) {
        if (values.includes(t)) continue;
        assert.equal(search(values, t).result, -1, `${name} n=${n} target=${t}`);
      }
    }
  }
});

test('every advanced search agrees with native indexOf on sorted data with duplicates', () => {
  for (const [name, search] of Object.entries(ADVANCED_SEARCHES)) {
    for (let seed = 1; seed <= 20; seed++) {
      const rnd = mulberry32(seed);
      const values = Array.from({ length: 30 }, () => Math.floor(rnd() * 10)).sort((a, b) => a - b);
      for (let t = -1; t <= 10; t++) {
        const r = search(values, t).result;
        if (values.includes(t)) {
          assert.ok(r >= 0 && values[r] === t, `${name} seed=${seed} target=${t}`);
        } else {
          assert.equal(r, -1, `${name} seed=${seed} target=${t}`);
        }
      }
    }
  }
});

test('jump search uses at most about 2 * sqrt(n) comparisons', () => {
  const n = 1000;
  const values = distinctSorted(n, 9);
  for (const idx of [0, 1, 250, 500, 999]) {
    const steps = ADVANCED_SEARCHES.jump(values, values[idx] as number).steps;
    const compares = steps.filter((s) => s.action === 'compare').length;
    assert.ok(compares <= 2 * Math.ceil(Math.sqrt(n)) + 2, `index ${idx}: ${compares} comparisons`);
  }
});

test('exponential search uses at most about 2 * log2(n) + 2 comparisons', () => {
  const n = 1024;
  const values = distinctSorted(n, 4);
  for (let idx = 0; idx < n; idx += 37) {
    const steps = ADVANCED_SEARCHES.exponential(values, values[idx] as number).steps;
    const compares = steps.filter((s) => s.action === 'compare').length;
    assert.ok(compares <= 2 * Math.log2(n) + 2, `index ${idx}: ${compares} comparisons`);
  }
});

test('interpolation search finds a value on evenly spaced data in one probe', () => {
  const values = Array.from({ length: 1000 }, (_, i) => i * 3);
  const t = ADVANCED_SEARCHES.interpolation(values, 2100);
  assert.equal(t.result, 700);
  const compares = t.steps.filter((s) => s.action === 'compare').length;
  assert.equal(compares, 1);
});

test('ternary search keeps the search range within the array at every step', () => {
  const values = distinctSorted(100, 5);
  const t = ADVANCED_SEARCHES.ternary(values, values[63] as number);
  assert.equal(t.result, 63);
  for (const step of t.steps) {
    for (const i of step.active) assert.ok(i >= 0 && i < values.length);
  }
});

test('every trace ends with a found or miss step matching the result', () => {
  for (const [name, search] of Object.entries(ADVANCED_SEARCHES)) {
    const values = distinctSorted(20, 2);
    const hit = search(values, values[10] as number);
    const miss = search(values, -5);
    const endHit = hit.steps.at(-1);
    const endMiss = miss.steps.at(-1);
    assert.equal(endHit?.action, 'found', name);
    assert.equal(endMiss?.action, 'miss', name);
    assert.equal(hit.result, 10, name);
    assert.equal(miss.result, -1, name);
  }
});

test('lower bound finds the first value at least the target, with repeats, gaps and both ends', () => {
  const rnd = mulberry32(404);
  for (let k = 0; k < 300; k++) {
    const values = Array.from({ length: Math.floor(rnd() * 14) }, () => 1 + Math.floor(rnd() * 8)).sort((a, b) => a - b);
    const target = Math.floor(rnd() * 11);
    const expected = values.findIndex((v) => v >= target);
    const trace = lowerBound(values, target);
    assert.equal(trace.result, expected === -1 ? values.length : expected, `${target} in ${values.join(',')}`);
    // One look per halving: at most ⌈log2(n + 1)⌉.
    const looks = trace.steps.filter((s) => s.action === 'compare').length;
    assert.ok(looks <= Math.ceil(Math.log2(values.length + 1)), `${looks} looks for n = ${values.length}`);
    const last = trace.steps.at(-1);
    const key = expected === -1 ? 'tr_lb_none' : values[expected] === target ? 'tr_lb_first' : 'tr_lb_insert';
    assert.equal(last?.say?.key, key);
  }
});
