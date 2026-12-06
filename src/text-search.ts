// Knuth-Morris-Pratt string search. First the prefix table: for each position of the pattern, the length of the
// longest proper prefix that is also a suffix of the pattern up to there. Then the search: on a mismatch the
// pattern slides by what the table says instead of starting again one place further, so no letter of the text
// is read twice in a row of matches. Every comparison, table write and slide is recorded.

import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type KmpAction = 'start' | 'table' | 'compare' | 'match' | 'slide' | 'step' | 'found' | 'done';

export interface KmpStep {
  /** 'table' while the prefix table is built, 'search' once the text is scanned. */
  phase: 'table' | 'search';
  /** The prefix table so far; null where nothing is written yet. */
  lps: readonly (number | null)[];
  /** Position in the text (search phase) or in the pattern (table phase). */
  i: number;
  /** Position in the pattern being compared. */
  j: number;
  /** Where the pattern's first letter sits under the text (search phase). */
  shift: number;
  /** The result of the comparison shown, if this step compares two letters. */
  outcome: 'match' | 'mismatch' | null;
  /** Start positions of the matches found so far. */
  found: readonly number[];
  /** Letter comparisons so far, table included. */
  comparisons: number;
  action: KmpAction;
  message: string;
  say: Say;
}

export interface KmpTrace {
  text: string;
  pattern: string;
  steps: KmpStep[];
  /** Start positions of every match. */
  matches: number[];
  /** Letter comparisons KMP made, table included. */
  comparisons: number;
  /** Letter comparisons the plain search (restart one place further) makes on the same input. */
  naive: number;
}

/** Comparisons made by the plain search, which slides the pattern by one after every mismatch. */
export function naiveComparisons(text: string, pattern: string): number {
  let count = 0;
  for (let s = 0; s + pattern.length <= text.length; s++) {
    for (let j = 0; j < pattern.length; j++) {
      count++;
      if (text[s + j] !== pattern[j]) break;
    }
  }
  return count;
}

/** Every start position of pattern in text, the plain way: the reference for the tests. */
export function naiveMatches(text: string, pattern: string): number[] {
  const out: number[] = [];
  if (!pattern) return out;
  for (let s = 0; s + pattern.length <= text.length; s++) if (text.startsWith(pattern, s)) out.push(s);
  return out;
}

export function kmp(text: string, pattern: string): KmpTrace {
  const m = pattern.length;
  const lps = new Array<number | null>(m).fill(null);
  const steps: KmpStep[] = [];
  const found: number[] = [];
  let comparisons = 0;
  const push = (
    phase: KmpStep['phase'],
    action: KmpAction,
    i: number,
    j: number,
    shift: number,
    outcome: KmpStep['outcome'],
    key: TraceKey,
    vars: Vars = {},
  ): void => {
    steps.push({ phase, lps: [...lps], i, j, shift, outcome, found: [...found], comparisons, action, ...caption(key, vars) });
  };

  push('table', 'start', 0, 0, 0, null, 'tr_kmp_start', { p: pattern || '∅' });
  if (m > 0) {
    lps[0] = 0;
    push('table', 'table', 0, 0, 0, null, 'tr_kmp_first');
  }
  // Prefix table: len is the length of the current prefix that is also a suffix.
  let len = 0;
  let i = 1;
  while (i < m) {
    comparisons++;
    const a = pattern[i] ?? '';
    const b = pattern[len] ?? '';
    if (a === b) {
      len++;
      lps[i] = len;
      push('table', 'table', i, len - 1, 0, 'match', 'tr_kmp_extend', { a, i: i + 1, v: len });
      i++;
    } else if (len > 0) {
      const back = lps[len - 1] ?? 0;
      push('table', 'slide', i, len, 0, 'mismatch', 'tr_kmp_fallback', { a, b, v: back });
      len = back;
    } else {
      lps[i] = 0;
      push('table', 'table', i, 0, 0, 'mismatch', 'tr_kmp_zero', { a, i: i + 1 });
      i++;
    }
  }

  // Search: i walks the text and never moves back; j is how much of the pattern matches so far.
  let t = 0;
  let j = 0;
  if (m > 0) push('search', 'start', 0, 0, 0, null, 'tr_kmp_search');
  while (m > 0 && t < text.length) {
    comparisons++;
    const a = text[t] ?? '';
    const b = pattern[j] ?? '';
    if (a === b) {
      push('search', 'match', t, j, t - j, 'match', 'tr_kmp_match', { a, t: t + 1, j: j + 1 });
      t++;
      j++;
      if (j === m) {
        found.push(t - m);
        const next = lps[m - 1] ?? 0;
        push('search', 'found', t - 1, m - 1, t - m, null, 'tr_kmp_found', { s: t - m + 1, v: next });
        j = next;
      }
    } else if (j > 0) {
      const next = lps[j - 1] ?? 0;
      push('search', 'slide', t, j, t - j, 'mismatch', 'tr_kmp_slide', { a, b, v: next });
      j = next;
    } else {
      push('search', 'step', t, 0, t, 'mismatch', 'tr_kmp_step', { a, b });
      t++;
    }
  }
  const naive = naiveComparisons(text, pattern);
  push('search', 'done', Math.max(0, t - 1), Math.max(0, j - 1), Math.max(0, t - j), null, 'tr_kmp_done', {
    n: found.length,
    k: comparisons,
    naive,
  });
  return { text, pattern, steps, matches: found, comparisons, naive };
}

/** Text and pattern pairs for "New data": a classic, a pattern that repeats itself, and a near miss. */
export const KMP_PAIRS: readonly (readonly [string, string])[] = [
  ['ABABDABACDABABCABAB', 'ABABCABAB'],
  ['AABAACAADAABAABA', 'AABA'],
  ['AAAAAAAAAB', 'AAAB'],
  ['BANANANABANANA', 'NANA'],
  ['MISSISSIPPI', 'ISSI'],
];

/** The longest text and pattern the page draws. */
export const MAX_TEXT = 24;
export const MAX_PATTERN = 10;
