// A Fenwick tree (binary indexed tree) as a trace. Cell i of the tree holds the sum of the values from
// i - low(i) + 1 to i, where low(i) is the lowest set bit of i. A prefix sum adds the cells found by clearing
// that bit again and again; an update adds to the cells found by adding it. Both touch about log2 n cells.

import { mulberry32 } from './rng';
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type FwAction = 'start' | 'add' | 'take' | 'sum' | 'done';

export interface FwStep {
  /** The values, from position 1 (index 0 unused). */
  values: readonly number[];
  /** The tree cells, from 1 (index 0 unused). */
  tree: readonly number[];
  /** Tree cells this step reads or writes. */
  active: readonly number[];
  /** Positions of the values this step is about, for the value row. */
  span: readonly [number, number] | null;
  /** The running total of a prefix sum, or null. */
  total: number | null;
  action: FwAction;
  message: string;
  say: Say;
}

/** The lowest set bit of i: the length of the range cell i covers. */
export const low = (i: number): number => i & -i;

export class FenwickTree {
  private readonly values: number[];
  private readonly tree: number[];
  readonly steps: FwStep[] = [];

  constructor(readonly n: number) {
    this.values = new Array<number>(n + 1).fill(0);
    this.tree = new Array<number>(n + 1).fill(0);
    this.push('start', [], null, null, 'tr_fw_start', { n });
  }

  private push(
    action: FwAction,
    active: number[],
    span: [number, number] | null,
    total: number | null,
    key: TraceKey,
    vars: Vars = {},
  ): void {
    this.steps.push({ values: [...this.values], tree: [...this.tree], active, span, total, action, ...caption(key, vars) });
  }

  /** Adds delta to the value at position i (1-based). */
  add(i: number, delta: number): void {
    this.values[i] = (this.values[i] ?? 0) + delta;
    for (let j = i; j <= this.n; j += low(j)) {
      this.tree[j] = (this.tree[j] ?? 0) + delta;
      this.push('add', [j], [j - low(j) + 1, j], null, 'tr_fw_add', { i, d: delta, j, lo: j - low(j) + 1, next: j + low(j) });
    }
  }

  /** The sum of the values at positions 1 to i. */
  prefix(i: number): number {
    let s = 0;
    for (let j = i; j > 0; j -= low(j)) {
      s += this.tree[j] ?? 0;
      this.push('take', [j], [j - low(j) + 1, j], s, 'tr_fw_take', { j, lo: j - low(j) + 1, v: this.tree[j] ?? 0, s });
    }
    this.push('sum', [], i > 0 ? [1, i] : null, s, 'tr_fw_prefix', { i, s });
    return s;
  }

  /** The sum of the values at positions l to r. */
  rangeSum(l: number, r: number): number {
    const s = this.prefix(r) - this.prefix(l - 1);
    this.push('sum', [], [l, r], s, 'tr_fw_range', { l, r, a: r, b: l - 1, s });
    return s;
  }

  trace(): FwStep[] {
    this.push('done', [], null, null, 'tr_fw_done', { n: this.n });
    return this.steps;
  }
}

/** The page's run: eight values from the seed added one by one, a prefix sum, a range sum, a change, and again. */
export function fenwickDemo(seed: number): FwStep[] {
  const rnd = mulberry32(seed * 1301 + 17);
  const n = 8;
  const f = new FenwickTree(n);
  for (let i = 1; i <= n; i++) f.add(i, 1 + Math.floor(rnd() * 9));
  f.prefix(7);
  f.rangeSum(3, 6);
  f.add(3, 5);
  f.rangeSum(3, 6);
  return f.trace();
}
