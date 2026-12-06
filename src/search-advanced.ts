// Advanced searches on sorted arrays, recorded as traces with the same snapshot format as sorting.ts.
// Each probe is a real comparison in the algorithm, so the trace reflects the actual search.
import { Recorder, type Trace } from './sorting';

/** Jump search: checks every block boundary, then scans the block that may hold the value. */
export function jumpSearch(values: readonly number[], target: number): Trace {
  const r = new Recorder(values);
  const n = r.a.length;
  if (n === 0) {
    r.end('miss', [], 'empty');
    return { steps: r.steps, result: -1 };
  }
  const block = Math.max(1, Math.floor(Math.sqrt(n)));
  let prev = 0;
  let next = block;
  while (r.see(Math.min(next, n) - 1, 'block') < target) {
    prev = next;
    next += block;
    if (prev >= n) {
      r.end('miss', [], 'past');
      return { steps: r.steps, result: -1 };
    }
  }
  for (let i = prev; i < Math.min(next, n); i++) {
    if (r.see(i) === target) {
      r.end('found', [i]);
      return { steps: r.steps, result: i };
    }
  }
  r.end('miss', []);
  return { steps: r.steps, result: -1 };
}

/**
 * Interpolation search: guesses the position from the value, assuming the values are spread evenly.
 * Fast on uniform data, linear in the worst case.
 */
export function interpolationSearch(values: readonly number[], target: number): Trace {
  const r = new Recorder(values);
  let lo = 0;
  let hi = r.a.length - 1;
  while (lo <= hi && target >= r.get(lo) && target <= r.get(hi)) {
    const a = r.get(lo);
    const b = r.get(hi);
    const pos = a === b ? lo : lo + Math.floor(((target - a) * (hi - lo)) / (b - a));
    const v = r.see(pos);
    if (v === target) {
      r.end('found', [pos]);
      return { steps: r.steps, result: pos };
    }
    if (v < target) lo = pos + 1;
    else hi = pos - 1;
  }
  r.end('miss', []);
  return { steps: r.steps, result: -1 };
}

/** Exponential search: doubles an index until it passes the value, then binary searches that range. */
export function exponentialSearch(values: readonly number[], target: number): Trace {
  const r = new Recorder(values);
  const n = r.a.length;
  if (n === 0) {
    r.end('miss', [], 'empty');
    return { steps: r.steps, result: -1 };
  }
  if (r.see(0, 'first') === target) {
    r.end('found', [0], 'first');
    return { steps: r.steps, result: 0 };
  }
  let bound = 1;
  while (bound < n) {
    const v = r.see(bound, 'bound');
    if (v === target) {
      r.end('found', [bound], 'boundFound');
      return { steps: r.steps, result: bound };
    }
    if (v > target) break;
    bound *= 2;
  }
  let lo = bound >> 1;
  let hi = Math.min(bound, n - 1);
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = r.see(mid);
    if (v === target) {
      r.end('found', [mid]);
      return { steps: r.steps, result: mid };
    }
    if (v < target) lo = mid + 1;
    else hi = mid - 1;
  }
  r.end('miss', []);
  return { steps: r.steps, result: -1 };
}

/** Ternary search: splits the range in three and keeps the third that can hold the value. */
export function ternarySearch(values: readonly number[], target: number): Trace {
  const r = new Recorder(values);
  let lo = 0;
  let hi = r.a.length - 1;
  while (lo <= hi) {
    const third = Math.floor((hi - lo) / 3);
    const m1 = lo + third;
    const m2 = hi - third;
    if (r.see(m1) === target) {
      r.end('found', [m1]);
      return { steps: r.steps, result: m1 };
    }
    if (r.see(m2, 'second') === target) {
      r.end('found', [m2], 'secondFound');
      return { steps: r.steps, result: m2 };
    }
    if (target < r.get(m1)) hi = m1 - 1;
    else if (target > r.get(m2)) lo = m2 + 1;
    else {
      lo = m1 + 1;
      hi = m2 - 1;
    }
  }
  r.end('miss', []);
  return { steps: r.steps, result: -1 };
}

export const ADVANCED_SEARCHES = {
  jump: jumpSearch,
  interpolation: interpolationSearch,
  exponential: exponentialSearch,
  ternary: ternarySearch,
} as const;
