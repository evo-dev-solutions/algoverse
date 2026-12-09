// Fundamentals: how the work of a loop grows with n. For n = 2, 4, … 64 the trace really runs three loop shapes
// (one loop, a loop inside a loop, and a loop that halves n) and records how many times each body ran.

import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type Shape = 'linear' | 'quadratic' | 'logarithmic';

export interface Counts {
  n: number;
  linear: number;
  quadratic: number;
  logarithmic: number;
}

export interface GrowthStep {
  /** The counts measured so far, one entry per n. The last entry may be partly filled (null until measured). */
  points: readonly { n: number; linear: number | null; quadratic: number | null; logarithmic: number | null }[];
  /** The shape this step measured, or null. */
  focus: Shape | null;
  action: 'start' | 'measure' | 'done';
  message: string;
  say: Say;
}

export interface GrowthTrace {
  sizes: readonly number[];
  steps: GrowthStep[];
}

export const GROWTH_SIZES: readonly number[] = [2, 4, 8, 16, 32, 64];

/** Runs each loop shape for one n and counts how many times its body runs. */
export function countLoops(n: number): Counts {
  let linear = 0;
  for (let i = 0; i < n; i++) linear++;
  let quadratic = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) quadratic++;
  let logarithmic = 0;
  for (let k = n; k > 1; k = Math.floor(k / 2)) logarithmic++;
  return { n, linear, quadratic, logarithmic };
}

const KEYS: Record<Shape, TraceKey> = { linear: 'tr_cx_lin', quadratic: 'tr_cx_quad', logarithmic: 'tr_cx_log' };

export function growth(sizes: readonly number[] = GROWTH_SIZES): GrowthTrace {
  const steps: GrowthStep[] = [];
  const points: { n: number; linear: number | null; quadratic: number | null; logarithmic: number | null }[] = [];
  const push = (action: GrowthStep['action'], focus: Shape | null, key: TraceKey, vars: Vars = {}): void => {
    steps.push({ points: points.map((p) => ({ ...p })), focus, action, ...caption(key, vars) });
  };
  push('start', null, 'tr_cx_start', { a: sizes[0] ?? 0, b: sizes.at(-1) ?? 0 });
  let before: Counts | null = null;
  for (const n of sizes) {
    const c = countLoops(n);
    const p: (typeof points)[number] = { n, linear: null, quadratic: null, logarithmic: null };
    points.push(p);
    for (const shape of ['linear', 'quadratic', 'logarithmic'] as const) {
      p[shape] = c[shape];
      push('measure', shape, KEYS[shape], { n, c: c[shape], p: before ? before[shape] : '–' });
    }
    before = c;
  }
  const first = countLoops(sizes[0] ?? 1);
  const last = countLoops(sizes.at(-1) ?? 1);
  push('done', null, 'tr_cx_done', {
    a: first.n,
    b: last.n,
    x: last.n / first.n,
    lin: last.linear / first.linear,
    quad: last.quadratic / first.quadratic,
    log: last.logarithmic - first.logarithmic,
  });
  return { sizes, steps };
}
