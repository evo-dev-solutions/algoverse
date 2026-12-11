// Dynamic programming on a table. Each cell answers a smaller version of the problem and is computed only from
// cells that are already filled. Every fill is recorded with the cells it read; a traceback then walks back
// through the finished table to rebuild the answer itself (the shared letters, the edits or the chosen items),
// not only its size.

import { mulberry32 } from './rng';
import type { Edge } from './network';
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

/** A table position: [row, column]. */
export type Cell = readonly [number, number];

export type DpAction = 'start' | 'base' | 'fill' | 'trace' | 'done';

export interface DpStep {
  /** The table as it stands after this step; null where nothing is written yet. */
  table: readonly (readonly (number | null)[])[];
  /** The cell this step writes or visits. */
  cell: Cell | null;
  /** The cells this step reads: the smaller cases a fill is computed from, or where the traceback goes next. */
  reads: readonly Cell[];
  /** Cells walked by the traceback so far. */
  path: readonly Cell[];
  /** Cells of the path that belong to the answer: a shared letter, an edit, a chosen item. */
  picks: readonly Cell[];
  action: DpAction;
  message: string;
  say: Say;
}

export interface DpTrace {
  /** One label per table row; row 0 is the empty case. */
  rows: string[];
  /** One label per table column; column 0 is the empty case. */
  cols: string[];
  steps: DpStep[];
  /** The value in the answer cell (bottom right). */
  answer: number;
  /** Number of cells written, base cases included: the work the table does. */
  cells: number;
}

class Table {
  readonly grid: (number | null)[][];
  readonly steps: DpStep[] = [];
  readonly path: Cell[] = [];
  readonly picks: Cell[] = [];
  cells = 0;

  constructor(rows: number, cols: number) {
    this.grid = Array.from({ length: rows }, () => new Array<number | null>(cols).fill(null));
  }

  get(r: number, c: number): number {
    return this.grid[r]?.[c] ?? 0;
  }

  set(r: number, c: number, v: number): void {
    const row = this.grid[r];
    if (!row) return;
    row[c] = v;
    this.cells++;
  }

  push(action: DpAction, cell: Cell | null, reads: readonly Cell[], key: TraceKey, vars: Vars = {}): void {
    this.steps.push({
      table: this.grid.map((row) => [...row]),
      cell,
      reads: [...reads],
      path: [...this.path],
      picks: [...this.picks],
      action,
      ...caption(key, vars),
    });
  }
}

const EMPTY = '∅';
const shown = (word: string): string => word || EMPTY;

/** Longest common subsequence of two words: cell (i, j) holds its length for the first i and j letters. */
export function lcs(a: string, b: string): DpTrace {
  const n = a.length;
  const m = b.length;
  const t = new Table(n + 1, m + 1);
  t.push('start', null, [], 'tr_dp_lcs_start', { a: shown(a), b: shown(b) });
  for (let i = 0; i <= n; i++) t.set(i, 0, 0);
  for (let j = 1; j <= m; j++) t.set(0, j, 0);
  t.push('base', null, [], 'tr_dp_lcs_base');
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const x = a[i - 1] ?? '';
      const y = b[j - 1] ?? '';
      if (x === y) {
        const v = t.get(i - 1, j - 1) + 1;
        t.set(i, j, v);
        t.push('fill', [i, j], [[i - 1, j - 1]], 'tr_dp_lcs_match', { x, v });
      } else {
        const v = Math.max(t.get(i - 1, j), t.get(i, j - 1));
        t.set(i, j, v);
        t.push(
          'fill',
          [i, j],
          [
            [i - 1, j],
            [i, j - 1],
          ],
          'tr_dp_lcs_skip',
          { x, y, v },
        );
      }
    }
  }
  // Traceback: a shared letter means the value came from up-left; otherwise follow the larger neighbour.
  let i = n;
  let j = m;
  let s = '';
  while (i > 0 && j > 0) {
    const x = a[i - 1] ?? '';
    t.path.push([i, j]);
    if (x === b[j - 1]) {
      t.picks.push([i, j]);
      s = x + s;
      t.push('trace', [i, j], [[i - 1, j - 1]], 'tr_dp_lcs_take', { x });
      i--;
      j--;
    } else if (t.get(i - 1, j) >= t.get(i, j - 1)) {
      t.push('trace', [i, j], [[i - 1, j]], 'tr_dp_lcs_up');
      i--;
    } else {
      t.push('trace', [i, j], [[i, j - 1]], 'tr_dp_lcs_left');
      j--;
    }
  }
  if (s) t.push('done', null, [], 'tr_dp_lcs_done', { s, n: s.length });
  else t.push('done', null, [], 'tr_dp_lcs_none');
  return { rows: [EMPTY, ...a], cols: [EMPTY, ...b], steps: t.steps, answer: t.get(n, m), cells: t.cells };
}

/** Levenshtein distance: cell (i, j) holds the fewest edits turning the first i letters of a into the first j of b. */
export function editDistance(a: string, b: string): DpTrace {
  const n = a.length;
  const m = b.length;
  const t = new Table(n + 1, m + 1);
  t.push('start', null, [], 'tr_dp_ed_start', { a: shown(a), b: shown(b) });
  for (let i = 0; i <= n; i++) t.set(i, 0, i);
  for (let j = 1; j <= m; j++) t.set(0, j, j);
  t.push('base', null, [], 'tr_dp_ed_base');
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const x = a[i - 1] ?? '';
      const y = b[j - 1] ?? '';
      if (x === y) {
        const v = t.get(i - 1, j - 1);
        t.set(i, j, v);
        t.push('fill', [i, j], [[i - 1, j - 1]], 'tr_dp_ed_same', { x, v });
      } else {
        const r = t.get(i - 1, j - 1);
        const d = t.get(i - 1, j);
        const ins = t.get(i, j - 1);
        const v = 1 + Math.min(r, d, ins);
        t.set(i, j, v);
        t.push(
          'fill',
          [i, j],
          [
            [i - 1, j - 1],
            [i - 1, j],
            [i, j - 1],
          ],
          'tr_dp_ed_diff',
          { x, y, r, d, i: ins, v },
        );
      }
    }
  }
  // Traceback: each move names the edit that explains the value, from the last letters back to the first.
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    t.path.push([i, j]);
    const x = a[i - 1] ?? '';
    const y = b[j - 1] ?? '';
    const here = t.get(i, j);
    if (i > 0 && j > 0 && x === y && here === t.get(i - 1, j - 1)) {
      t.push('trace', [i, j], [[i - 1, j - 1]], 'tr_dp_ed_keep', { x });
      i--;
      j--;
    } else if (i > 0 && j > 0 && here === t.get(i - 1, j - 1) + 1) {
      t.picks.push([i, j]);
      t.push('trace', [i, j], [[i - 1, j - 1]], 'tr_dp_ed_replace', { x, y });
      i--;
      j--;
    } else if (i > 0 && here === t.get(i - 1, j) + 1) {
      t.picks.push([i, j]);
      t.push('trace', [i, j], [[i - 1, j]], 'tr_dp_ed_delete', { x });
      i--;
    } else {
      t.picks.push([i, j]);
      t.push('trace', [i, j], [[i, j - 1]], 'tr_dp_ed_insert', { y });
      j--;
    }
  }
  const answer = t.get(n, m);
  t.push('done', null, [], 'tr_dp_ed_done', { n: answer, a: shown(a), b: shown(b) });
  return { rows: [EMPTY, ...a], cols: [EMPTY, ...b], steps: t.steps, answer, cells: t.cells };
}

export interface Item {
  /** Weight, a whole number of at least 1. */
  w: number;
  /** Value. */
  v: number;
}

/** 0/1 knapsack: cell (i, c) holds the best value using the first i items with capacity c. */
export function knapsack(items: readonly Item[], capacity: number): DpTrace {
  const n = items.length;
  const cap = Math.max(0, Math.floor(capacity));
  const t = new Table(n + 1, cap + 1);
  t.push('start', null, [], 'tr_dp_ks_start', { n, cap });
  for (let c = 0; c <= cap; c++) t.set(0, c, 0);
  for (let i = 1; i <= n; i++) t.set(i, 0, 0);
  t.push('base', null, [], 'tr_dp_ks_base');
  for (let i = 1; i <= n; i++) {
    const { w, v: value } = items[i - 1] ?? { w: 1, v: 0 };
    for (let c = 1; c <= cap; c++) {
      if (w > c) {
        const v = t.get(i - 1, c);
        t.set(i, c, v);
        t.push('fill', [i, c], [[i - 1, c]], 'tr_dp_ks_nofit', { i, w, c, v });
      } else {
        const skip = t.get(i - 1, c);
        const take = t.get(i - 1, c - w) + value;
        const v = Math.max(skip, take);
        t.set(i, c, v);
        t.push(
          'fill',
          [i, c],
          [
            [i - 1, c],
            [i - 1, c - w],
          ],
          'tr_dp_ks_best',
          { i, skip, take, v },
        );
      }
    }
  }
  // Traceback: a value that differs from the row above can only come from taking that row's item.
  let c = cap;
  const chosen: number[] = [];
  for (let i = n; i >= 1; i--) {
    const w = items[i - 1]?.w ?? 1;
    t.path.push([i, c]);
    if (t.get(i, c) !== t.get(i - 1, c)) {
      t.picks.push([i, c]);
      chosen.unshift(i);
      t.push('trace', [i, c], [[i - 1, c - w]], 'tr_dp_ks_take', { i });
      c -= w;
    } else {
      t.push('trace', [i, c], [[i - 1, c]], 'tr_dp_ks_skip', { i });
    }
  }
  const answer = t.get(n, cap);
  if (chosen.length) t.push('done', null, [], 'tr_dp_ks_done', { v: answer, items: chosen.join(', ') });
  else t.push('done', null, [], 'tr_dp_ks_empty');
  const rows = [EMPTY, ...items.map((it, k) => `${k + 1}: w${it.w} v${it.v}`)];
  const cols = Array.from({ length: cap + 1 }, (_, k) => String(k));
  return { rows, cols, steps: t.steps, answer, cells: t.cells };
}

/**
 * Fibonacci numbers bottom-up: F(0) = 0, F(1) = 1, and each next cell adds the two before it. The last caption
 * compares the n - 1 additions with the calls plain recursion would make, 2·F(n + 1) - 1.
 */
export function fibonacci(n: number): DpTrace {
  const size = Math.max(2, Math.floor(n));
  const t = new Table(1, size + 1);
  t.push('start', null, [], 'tr_dp_fib_start', { n: size });
  t.set(0, 0, 0);
  t.set(0, 1, 1);
  t.push('base', null, [], 'tr_dp_fib_base');
  for (let i = 2; i <= size; i++) {
    const a = t.get(0, i - 1);
    const b = t.get(0, i - 2);
    t.set(0, i, a + b);
    t.push(
      'fill',
      [0, i],
      [
        [0, i - 1],
        [0, i - 2],
      ],
      'tr_dp_fib_fill',
      { i, a, b, v: a + b },
    );
  }
  const answer = t.get(0, size);
  const calls = 2 * (answer + t.get(0, size - 1)) - 1;
  t.picks.push([0, size]);
  t.push('done', [0, size], [], 'tr_dp_fib_done', { n: size, v: answer, k: size - 1, calls });
  return { rows: ['F'], cols: Array.from({ length: size + 1 }, (_, k) => String(k)), steps: t.steps, answer, cells: t.cells };
}

/**
 * Floyd-Warshall: cell (i, j) holds the cheapest known cost from i to j. It starts with the direct edges, then for
 * each node k in turn lets every path go through k when that is cheaper. Negative weights are fine as long as no
 * loop has a negative total. Only the cells that improve are shown as steps.
 */
export function floydWarshall(n: number, edges: readonly Edge[], names: (i: number) => string): DpTrace {
  const t = new Table(n, n);
  t.push('start', null, [], 'tr_dp_fw_start', { n });
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) t.set(i, j, i === j ? 0 : Infinity);
  for (const e of edges) {
    const row = t.grid[e.u];
    if (row) row[e.v] = Math.min(row[e.v] ?? Infinity, e.w);
  }
  t.push('base', null, [], 'tr_dp_fw_base', { m: edges.length });
  for (let k = 0; k < n; k++) {
    t.push('base', null, [], 'tr_dp_fw_via', { k: names(k) });
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const via = t.get(i, k) + t.get(k, j);
        if (via < t.get(i, j)) {
          const before = t.get(i, j);
          const row = t.grid[i];
          // Rewriting a cell is not a new cell: the count of cells filled stays n × n.
          if (row) row[j] = via;
          t.push(
            'fill',
            [i, j],
            [
              [i, k],
              [k, j],
            ],
            'tr_dp_fw_better',
            { i: names(i), j: names(j), k: names(k), v: via, old: before === Infinity ? '∞' : before },
          );
        }
      }
    }
  }
  const answer = t.get(0, n - 1);
  t.picks.push([0, n - 1]);
  t.push('done', [0, n - 1], [], 'tr_dp_fw_done', { a: names(0), b: names(n - 1), v: answer === Infinity ? '∞' : answer });
  const labels = Array.from({ length: n }, (_, i) => names(i));
  return { rows: labels, cols: labels, steps: t.steps, answer, cells: t.cells };
}

/** Ten values from 1 to 30, reproducible from the seed, for the increasing-subsequence table. */
export function randomSequence(seed: number): number[] {
  const rnd = mulberry32(seed * 3571 + 41);
  return Array.from({ length: 10 }, () => 1 + Math.floor(rnd() * 30));
}

/**
 * Longest increasing subsequence: cell i holds the length of the longest one that ends with value i. It reads
 * every earlier cell with a smaller value and extends the longest (the earliest on a tie). The traceback starts
 * at the first longest cell and follows the cell each one extended.
 */
export function longestIncreasing(values: readonly number[]): DpTrace {
  const a = values.length > 0 ? [...values] : [1];
  const n = a.length;
  const t = new Table(1, n);
  const prev = new Array<number>(n).fill(-1);
  t.push('start', null, [], 'tr_dp_lis_start', { n });
  for (let i = 0; i < n; i++) {
    const x = a[i] ?? 0;
    let best = 1;
    const reads: Cell[] = [];
    for (let j = 0; j < i; j++) {
      if ((a[j] ?? 0) >= x) continue;
      reads.push([0, j]);
      if (t.get(0, j) + 1 > best) {
        best = t.get(0, j) + 1;
        prev[i] = j;
      }
    }
    t.set(0, i, best);
    const p = prev[i] ?? -1;
    if (p < 0) t.push('fill', [0, i], reads, 'tr_dp_lis_alone', { x });
    else t.push('fill', [0, i], reads, 'tr_dp_lis_fill', { x, y: a[p] ?? 0, k: t.get(0, p), v: best });
  }
  let end = 0;
  for (let i = 1; i < n; i++) if (t.get(0, i) > t.get(0, end)) end = i;
  const answer = t.get(0, end);
  const out: number[] = [];
  for (let i = end; i >= 0; i = prev[i] ?? -1) {
    t.path.push([0, i]);
    t.picks.push([0, i]);
    out.unshift(a[i] ?? 0);
    const p = prev[i] ?? -1;
    t.push('trace', [0, i], p >= 0 ? [[0, p]] : [], 'tr_dp_lis_take', { x: a[i] ?? 0 });
  }
  t.push('done', null, [], 'tr_dp_lis_done', { v: answer, list: out.join(' < ') });
  return { rows: ['len'], cols: a.map(String), steps: t.steps, answer, cells: t.cells };
}

/**
 * Ten whole numbers from -9 to 9, reproducible from the seed. Draws again until the run both extends and starts
 * again at least twice each (and so has a gain), so every seed shows both choices.
 */
export function randomGains(seed: number): number[] {
  const rnd = mulberry32(seed * 7919 + 13);
  for (;;) {
    const a = Array.from({ length: 10 }, () => Math.floor(rnd() * 19) - 9);
    let run = a[0] ?? 0;
    let extend = 0;
    let restart = 0;
    for (const x of a.slice(1)) {
      if (run > 0) {
        extend++;
        run += x;
      } else {
        restart++;
        run = x;
      }
    }
    if (extend >= 2 && restart >= 2) return a;
  }
}

/**
 * Maximum subarray (Kadane): cell i holds the largest sum of a run of consecutive values that ends at value i.
 * It extends the run ending just before when that run's sum is above 0, and starts again from value i otherwise.
 * The answer is the largest cell; the traceback walks its run back to where it started.
 */
export function maxSubarray(values: readonly number[]): DpTrace {
  const a = values.length > 0 ? [...values] : [0];
  const n = a.length;
  const t = new Table(1, n);
  const from = new Array<number>(n).fill(0);
  t.push('start', null, [], 'tr_dp_ka_start', { n });
  for (let i = 0; i < n; i++) {
    const x = a[i] ?? 0;
    if (i === 0) {
      t.set(0, 0, x);
      t.push('fill', [0, 0], [], 'tr_dp_ka_first', { x });
      continue;
    }
    // p, not k: a table quiz adds the column label as k.
    const p = t.get(0, i - 1);
    if (p > 0) {
      from[i] = from[i - 1] ?? 0;
      t.set(0, i, p + x);
      t.push('fill', [0, i], [[0, i - 1]], 'tr_dp_ka_extend', { x, p, v: p + x });
    } else {
      from[i] = i;
      t.set(0, i, x);
      t.push('fill', [0, i], [[0, i - 1]], 'tr_dp_ka_restart', { x, p });
    }
  }
  let end = 0;
  for (let i = 1; i < n; i++) if (t.get(0, i) > t.get(0, end)) end = i;
  const answer = t.get(0, end);
  const start = from[end] ?? 0;
  for (let i = end; i >= start; i--) {
    t.path.push([0, i]);
    t.picks.push([0, i]);
    t.push('trace', [0, i], i > start ? [[0, i - 1]] : [], 'tr_dp_ka_take', { x: a[i] ?? 0 });
  }
  const run = a.slice(start, end + 1).map((x) => (x < 0 ? `(${x})` : String(x)));
  t.push('done', null, [], 'tr_dp_ka_done', { v: answer, list: run.join(' + ') });
  return { rows: ['best'], cols: a.map(String), steps: t.steps, answer, cells: t.cells };
}

/** The coin systems the page draws from: most of them make "largest coin first" give more coins than needed. */
export const COIN_SETS: readonly (readonly number[])[] = [
  [1, 3, 4],
  [1, 5, 6, 9],
  [2, 5],
  [1, 7, 10],
  [3, 5, 7],
  [1, 4, 6],
];

/** A coin system and an amount, reproducible from the seed. */
export function randomCoins(seed: number): { coins: number[]; amount: number } {
  const rnd = mulberry32(seed * 6151 + 29);
  const coins = [...(COIN_SETS[Math.floor(rnd() * COIN_SETS.length)] ?? [1, 3, 4])];
  return { coins, amount: 8 + Math.floor(rnd() * 8) };
}

/** Largest coin first, as a cashier would: the count it reaches, or null when it gets stuck. */
export function greedyCoins(coins: readonly number[], amount: number): number | null {
  let left = amount;
  let count = 0;
  for (const c of [...coins].sort((a, b) => b - a)) {
    count += Math.floor(left / c);
    left %= c;
  }
  return left === 0 ? count : null;
}

/**
 * Coin change: cell a holds the fewest coins that make the amount a. Each cell tries every coin c that fits and
 * reads cell a − c; ∞ marks an amount no mix of coins can make. Ties go to the smaller coin. The traceback follows
 * the coin each cell chose, and the end compares with taking the largest coin first.
 */
export function coinChange(coinsIn: readonly number[], amount: number): DpTrace {
  const coins = [...new Set(coinsIn.filter((c) => c > 0).map(Math.floor))].sort((a, b) => a - b);
  const size = Math.max(1, Math.floor(amount));
  const t = new Table(1, size + 1);
  const last = new Array<number>(size + 1).fill(0);
  t.push('start', null, [], 'tr_dp_cc_start', { coins: coins.join(', '), a: size });
  t.set(0, 0, 0);
  t.push('base', [0, 0], [], 'tr_dp_cc_base');
  for (let a = 1; a <= size; a++) {
    let best = Infinity;
    const reads: Cell[] = [];
    for (const c of coins) {
      if (c > a) continue;
      reads.push([0, a - c]);
      if (t.get(0, a - c) + 1 < best) {
        best = t.get(0, a - c) + 1;
        last[a] = c;
      }
    }
    t.set(0, a, best);
    if (best === Infinity) t.push('fill', [0, a], reads, 'tr_dp_cc_none', { a });
    else t.push('fill', [0, a], reads, 'tr_dp_cc_fill', { a, c: last[a] ?? 0, from: a - (last[a] ?? 0), v: best });
  }
  const answer = t.get(0, size);
  const greedy = greedyCoins(coins, size);
  const g = greedy === null ? '–' : greedy;
  if (answer === Infinity) {
    t.push('done', null, [], 'tr_dp_cc_impossible', { a: size, g });
  } else {
    const used: number[] = [];
    for (let a = size; a > 0; ) {
      const c = last[a] ?? a;
      t.path.push([0, a]);
      t.picks.push([0, a]);
      used.push(c);
      t.push('trace', [0, a], [[0, a - c]], 'tr_dp_cc_take', { a, c });
      a -= c;
    }
    t.push('done', null, [], 'tr_dp_cc_done', { a: size, v: answer, list: used.join(' + '), g });
  }
  return { rows: ['min'], cols: Array.from({ length: size + 1 }, (_, k) => String(k)), steps: t.steps, answer, cells: t.cells };
}

/** The dynamic-programming topics, in learning order. */
export const DP_IDS = ['fib', 'coins', 'lis', 'kadane', 'lcs', 'edit', 'knapsack', 'floyd'] as const;
export type DpId = (typeof DP_IDS)[number];

/** Word pairs for the string tables, chosen so each one teaches something (shared runs, reordering, no overlap). */
export const WORD_PAIRS: readonly (readonly [string, string])[] = [
  ['KITTEN', 'SITTING'],
  ['ABCBDAB', 'BDCABA'],
  ['SUNDAY', 'SATURDAY'],
  ['GARDEN', 'DANGER'],
  ['HORSE', 'ROSES'],
  ['STONE', 'NOTES'],
  ['INTENTION', 'EXECUTION'],
  ['ALGORITHM', 'RHYTHM'],
];

/** The longest word the page draws in a table. */
export const MAX_WORD = 9;

/** Keeps letters only, in capitals, at most `max` of them. */
export function cleanWord(raw: string, max = MAX_WORD): string {
  return Array.from(raw.toLocaleUpperCase().replace(/[^\p{L}]/gu, ''))
    .slice(0, max)
    .join('');
}

/** Four items and a capacity of 8, reproducible from the seed. Weights 1 to 5, values 1 to 9. */
export function randomItems(seed: number): { items: Item[]; capacity: number } {
  const rnd = mulberry32(seed * 7919 + 13);
  const items = Array.from({ length: 4 }, () => ({ w: 1 + Math.floor(rnd() * 5), v: 1 + Math.floor(rnd() * 9) }));
  return { items, capacity: 8 };
}
