// A segment tree for range minimum, as a trace. Node 1 covers every position; node k covering lo..hi splits
// into node 2k (lo..mid) and node 2k + 1 (mid + 1..hi). A query takes a node whole when it lies inside the
// range, skips it when it lies outside, and splits it otherwise; an update rewrites one leaf and its ancestors.

import { mulberry32 } from './rng';
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type SegMark = 'in' | 'out' | 'split';
export type SegAction = 'start' | 'build' | 'visit' | 'answer' | 'set' | 'up' | 'done';

export interface SegNode {
  k: number;
  lo: number;
  hi: number;
  depth: number;
}

export interface SegStep {
  /** The values, from position 1 (index 0 unused). */
  values: readonly number[];
  /** tree[k]: the minimum over node k's positions; Infinity before it is built. */
  tree: readonly number[];
  /** The node this step is about, or 0. */
  node: number;
  /** How the current query has treated each node so far. */
  marks: Readonly<Record<number, SegMark>>;
  /** The best minimum the current query has found, or null. */
  best: number | null;
  action: SegAction;
  message: string;
  say: Say;
}

const show = (v: number): string | number => (v === Infinity ? '∞' : v);

export class SegmentTree {
  private readonly values: number[];
  private readonly tree: number[];
  readonly nodes: SegNode[] = [];
  readonly steps: SegStep[] = [];
  private marks: Record<number, SegMark> = {};
  private best: number | null = null;

  constructor(values: readonly number[]) {
    const n = values.length;
    this.values = [0, ...values];
    this.tree = new Array<number>(4 * Math.max(1, n)).fill(Infinity);
    this.push('start', 0, 'tr_sg_start', { n });
    if (n > 0) this.build(1, 1, n, 0);
  }

  get n(): number {
    return this.values.length - 1;
  }

  private push(action: SegAction, node: number, key: TraceKey, vars: Vars = {}): void {
    this.steps.push({
      values: [...this.values],
      tree: [...this.tree],
      node,
      marks: { ...this.marks },
      best: this.best,
      action,
      ...caption(key, vars),
    });
  }

  private build(k: number, lo: number, hi: number, depth: number): void {
    this.nodes.push({ k, lo, hi, depth });
    if (lo === hi) {
      this.tree[k] = this.values[lo] ?? Infinity;
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    this.build(2 * k, lo, mid, depth + 1);
    this.build(2 * k + 1, mid + 1, hi, depth + 1);
    this.tree[k] = Math.min(this.tree[2 * k] ?? Infinity, this.tree[2 * k + 1] ?? Infinity);
    this.push('build', k, 'tr_sg_build', {
      lo,
      hi,
      a: show(this.tree[2 * k] ?? Infinity),
      b: show(this.tree[2 * k + 1] ?? Infinity),
      v: show(this.tree[k] ?? Infinity),
    });
  }

  /** The smallest value at positions l to r (1-based, inclusive). */
  min(l: number, r: number): number {
    this.marks = {};
    this.best = null;
    const v = this.n > 0 ? this.query(1, 1, this.n, l, r) : Infinity;
    this.push('answer', 0, 'tr_sg_answer', { l, r, v: show(v) });
    this.marks = {};
    this.best = null;
    return v;
  }

  private query(k: number, lo: number, hi: number, l: number, r: number): number {
    if (hi < l || lo > r) {
      this.marks[k] = 'out';
      this.push('visit', k, 'tr_sg_out', { lo, hi, l, r });
      return Infinity;
    }
    if (l <= lo && hi <= r) {
      this.marks[k] = 'in';
      const v = this.tree[k] ?? Infinity;
      this.best = Math.min(this.best ?? Infinity, v);
      this.push('visit', k, 'tr_sg_in', { lo, hi, v: show(v), best: show(this.best) });
      return v;
    }
    this.marks[k] = 'split';
    this.push('visit', k, 'tr_sg_split', { lo, hi, l, r });
    const mid = Math.floor((lo + hi) / 2);
    return Math.min(this.query(2 * k, lo, mid, l, r), this.query(2 * k + 1, mid + 1, hi, l, r));
  }

  /** Sets the value at position i and rewrites the minimum of every node above it. */
  set(i: number, v: number): void {
    if (i < 1 || i > this.n) return;
    this.values[i] = v;
    this.update(1, 1, this.n, i, v);
  }

  private update(k: number, lo: number, hi: number, i: number, v: number): void {
    if (lo === hi) {
      this.tree[k] = v;
      this.push('set', k, 'tr_sg_set', { i, v });
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    if (i <= mid) this.update(2 * k, lo, mid, i, v);
    else this.update(2 * k + 1, mid + 1, hi, i, v);
    this.tree[k] = Math.min(this.tree[2 * k] ?? Infinity, this.tree[2 * k + 1] ?? Infinity);
    this.push('up', k, 'tr_sg_up', { lo, hi, v: show(this.tree[k] ?? Infinity) });
  }

  trace(): SegStep[] {
    this.push('done', 0, 'tr_sg_done', { n: this.n });
    return this.steps;
  }
}

/** The page's run: eight values, a range minimum, a change that lowers it, and the same range again. */
export function segmentDemo(seed: number): { nodes: SegNode[]; steps: SegStep[] } {
  const rnd = mulberry32(seed * 4447 + 23);
  const values = Array.from({ length: 8 }, () => 1 + Math.floor(rnd() * 30));
  const st = new SegmentTree(values);
  st.min(2, 7);
  st.set(5, 0);
  st.min(2, 7);
  st.min(1, 3);
  return { nodes: st.nodes, steps: st.trace() };
}
