// Dynamic programming on a table. Each cell answers a smaller version of the problem and is computed only from
// cells that are already filled. Every fill is recorded with the cells it read; a traceback then walks back
// through the finished table to rebuild the answer itself (the shared letters, the edits or the chosen items),
// not only its size.

import { mulberry32 } from './rng';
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

/** The dynamic-programming topics, in learning order. */
export const DP_IDS = ['lcs', 'edit', 'knapsack'] as const;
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
