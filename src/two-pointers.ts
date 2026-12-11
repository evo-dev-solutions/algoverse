// Two pointers on a sorted array: one from each end, moving towards each other. Each step looks at a pair and
// rules out one value for good, so at most n − 1 pairs are looked at instead of the n(n − 1)/2 of trying them all.
import { Recorder, type Trace } from './sorting';

/** Finds two values that add up to target. The result is the left index of the pair, or -1. */
export function pairSum(values: readonly number[], target: number): Trace {
  const r = new Recorder(values);
  let lo = 0;
  let hi = r.a.length - 1;
  while (lo < hi) {
    const x = r.get(lo);
    const y = r.get(hi);
    const s = x + y;
    if (s === target) {
      r.comparisons++;
      r.end('found', [lo, hi], undefined, { key: 'tr_tp_found', vars: { x, y, t: target } });
      return { steps: r.steps, result: lo };
    }
    if (s < target) {
      r.look([lo, hi], 'less', { key: 'tr_tp_less', vars: { x, y, s, t: target } });
      lo++;
    } else {
      r.look([lo, hi], 'more', { key: 'tr_tp_more', vars: { x, y, s, t: target } });
      hi--;
    }
  }
  r.end('miss', [], undefined, { key: 'tr_tp_miss', vars: { t: target } });
  return { steps: r.steps, result: -1 };
}

/** Every pair, for checking: the smallest left index of a pair adding up to target, or -1. */
export function pairSumBrute(values: readonly number[], target: number): number {
  for (let i = 0; i < values.length; i++)
    for (let j = i + 1; j < values.length; j++) if ((values[i] ?? 0) + (values[j] ?? 0) === target) return i;
  return -1;
}

/**
 * Sliding window: the start of the k neighbouring values with the largest sum (the first one on a tie). The
 * first window is summed value by value; each slide then adds the value coming in and takes off the one going
 * out, so the whole run costs n reads plus one per slide instead of k per window.
 */
export function bestWindow(values: readonly number[], width: number): Trace {
  const r = new Recorder(values);
  const n = r.a.length;
  if (n === 0) {
    r.end('miss', [], undefined, { key: 'tr_sw_empty', vars: {} });
    return { steps: r.steps, result: -1 };
  }
  const k = Math.max(1, Math.min(Math.floor(width), n));
  let sum = 0;
  for (let i = 0; i < k; i++) {
    sum += r.get(i);
    r.look(
      Array.from({ length: i + 1 }, (_, j) => j),
      'grow',
      { key: 'tr_sw_grow', vars: { x: r.get(i), s: sum, k } },
    );
  }
  let best = sum;
  let start = 0;
  for (let i = k; i < n; i++) {
    const out = r.get(i - k);
    const into = r.get(i);
    const before = best;
    sum += into - out;
    const window = Array.from({ length: k }, (_, j) => i - k + 1 + j);
    if (sum > best) {
      best = sum;
      start = i - k + 1;
      r.look(window, 'better', { key: 'tr_sw_better', vars: { out, into, s: sum, b: before } });
    } else r.look(window, 'worse', { key: 'tr_sw_worse', vars: { out, into, s: sum, b: before } });
  }
  const bestRun = Array.from({ length: k }, (_, j) => start + j);
  r.end('found', bestRun, undefined, {
    key: 'tr_sw_done',
    vars: { k, s: best, list: bestRun.map((i) => r.get(i)).join(' + ') },
  });
  return { steps: r.steps, result: start };
}

/** Every window summed from scratch, for checking. */
export function bestWindowBrute(values: readonly number[], width: number): number {
  if (values.length === 0) return -1;
  const k = Math.max(1, Math.min(Math.floor(width), values.length));
  let best = -Infinity;
  let start = 0;
  for (let i = 0; i + k <= values.length; i++) {
    const s = values.slice(i, i + k).reduce((x, y) => x + y, 0);
    if (s > best) [best, start] = [s, i];
  }
  return start;
}

export const PAIR_SEARCHES = { pair: pairSum, window: bestWindow } as const;
