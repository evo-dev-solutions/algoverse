// Backtracking on the N-Queens puzzle: place one queen per row, from the top, in the first safe column; when a
// row has no safe column left, take back the queen above and move it further right. Every square tried, every
// conflict (with the queen that causes it), every placement and every step back is recorded.

import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type QueensAction = 'start' | 'try' | 'conflict' | 'place' | 'back' | 'solved' | 'none';

export interface QueensStep {
  /** queens[r] is the column of the queen in row r, or -1 when row r has none yet. */
  queens: readonly number[];
  /** The square this step is about, as [row, column], or null. */
  cell: readonly [number, number] | null;
  /** The queen that attacks the tried square, on a conflict. */
  attacker: readonly [number, number] | null;
  action: QueensAction;
  /** Squares tried so far. */
  tries: number;
  /** Queens taken back so far. */
  backs: number;
  message: string;
  say: Say;
}

export interface QueensTrace {
  n: number;
  steps: QueensStep[];
  /** The first solution found, as one column per row, or null when there is none. */
  solution: number[] | null;
}

/** The smallest and largest boards the page offers. */
export const MIN_QUEENS = 4;
export const MAX_QUEENS = 8;

/** First solution of the N-Queens puzzle by backtracking, recorded square by square. Rows and columns are 0-based. */
export function queens(size: number): QueensTrace {
  const n = Math.max(1, Math.floor(size));
  const board = new Array<number>(n).fill(-1);
  const steps: QueensStep[] = [];
  let tries = 0;
  let backs = 0;
  const push = (
    action: QueensAction,
    cell: readonly [number, number] | null,
    attacker: readonly [number, number] | null,
    key: TraceKey,
    vars: Vars = {},
  ): void => {
    steps.push({ queens: [...board], cell, attacker, action, tries, backs, ...caption(key, vars) });
  };

  /** The first queen above row r that attacks (r, c), and how: same column or same diagonal. */
  const attackerOf = (r: number, c: number): { row: number; col: number; diagonal: boolean } | null => {
    for (let q = 0; q < r; q++) {
      const qc = board[q] ?? -1;
      if (qc === c) return { row: q, col: qc, diagonal: false };
      if (Math.abs(qc - c) === r - q) return { row: q, col: qc, diagonal: true };
    }
    return null;
  };

  push('start', null, null, 'tr_bt_start', { n });
  let r = 0;
  let c = 0;
  while (r >= 0 && r < n) {
    if (c >= n) {
      // No safe column left in this row: take back the queen above and move it one column right.
      board[r] = -1;
      const above = r - 1;
      if (above < 0) break;
      const from = board[above] ?? 0;
      board[above] = -1;
      backs++;
      push('back', [above, from], null, 'tr_bt_back', { r: r + 1, p: above + 1 });
      r = above;
      c = from + 1;
      continue;
    }
    tries++;
    push('try', [r, c], null, 'tr_bt_try', { r: r + 1, c: c + 1 });
    const hit = attackerOf(r, c);
    if (hit) {
      push('conflict', [r, c], [hit.row, hit.col], hit.diagonal ? 'tr_bt_diag' : 'tr_bt_col', {
        r: r + 1,
        c: c + 1,
        q: hit.row + 1,
      });
      c++;
      continue;
    }
    board[r] = c;
    push('place', [r, c], null, 'tr_bt_place', { r: r + 1, c: c + 1 });
    r++;
    c = 0;
  }
  if (r === n) {
    push('solved', null, null, 'tr_bt_solved', { n, k: tries });
    return { n, steps, solution: [...board] };
  }
  push('none', null, null, 'tr_bt_none', { n });
  return { n, steps, solution: null };
}

/** True when no two queens share a column or a diagonal (one queen per row is given by the layout). */
export function isSafeLayout(cols: readonly number[]): boolean {
  for (let a = 0; a < cols.length; a++) {
    for (let b = a + 1; b < cols.length; b++) {
      const ca = cols[a] ?? -1;
      const cb = cols[b] ?? -1;
      if (ca === cb || Math.abs(ca - cb) === b - a) return false;
    }
  }
  return true;
}
