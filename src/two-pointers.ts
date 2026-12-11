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

export const PAIR_SEARCHES = { pair: pairSum } as const;
