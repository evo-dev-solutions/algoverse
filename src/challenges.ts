// Coding challenges: the learner writes the function in plain JavaScript and runs it on test cases. Each challenge
// has a starter, cases made from a seed, the answer each case must give (computed here, by code independent of the
// learner's), and a reference solution that the unit tests run through the same checks, so every challenge is
// known to be solvable.

import { mulberry32 } from './rng';

export interface Challenge {
  /** The topic it belongs to. */
  id: string;
  /** The name of the function the learner writes. */
  fn: string;
  starter: string;
  solution: string;
  /** The test cases, as argument lists. */
  cases: (seed: number) => unknown[][];
  /** The answer a case must give. */
  expected: (...args: never[]) => unknown;
}

const ints = (rnd: () => number, n: number, lo: number, hi: number): number[] =>
  Array.from({ length: n }, () => lo + Math.floor(rnd() * (hi - lo + 1)));

/** Distinct sorted values, so a search has exactly one right index. */
const distinctSorted = (rnd: () => number, n: number): number[] => {
  const set = new Set<number>();
  while (set.size < n) set.add(1 + Math.floor(rnd() * 99));
  return [...set].sort((a, b) => a - b);
};

function lcsLength(a: string, b: string): number {
  let prev = new Array<number>(b.length + 1).fill(0);
  for (const x of a) {
    const row = [0];
    for (let j = 1; j <= b.length; j++)
      row[j] = x === b[j - 1] ? (prev[j - 1] ?? 0) + 1 : Math.max(prev[j] ?? 0, row[j - 1] ?? 0);
    prev = row;
  }
  return prev[b.length] ?? 0;
}

/** The most activities that fit, by trying every subset (the lists are short). */
function bestCount(acts: [number, number][]): number {
  let best = 0;
  for (let mask = 0; mask < 1 << acts.length; mask++) {
    const pick = acts.filter((_, i) => mask & (1 << i)).sort((p, q) => p[0] - q[0]);
    if (pick.every((p, i) => i === 0 || (pick[i - 1]?.[1] ?? 0) <= p[0])) best = Math.max(best, pick.length);
  }
  return best;
}

export const CHALLENGES: readonly Challenge[] = [
  {
    id: 'bubble',
    fn: 'bubbleSort',
    starter: `function bubbleSort(a) {
  // Compare neighbours and swap them when they are out of order,
  // pass after pass, until a pass swaps nothing.
  return a;
}`,
    solution: `function bubbleSort(a) {
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return a;
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 31 + 1);
      return [
        [[]],
        [[7]],
        [[2, 1]],
        [[1, 2, 3, 4]],
        [[4, 3, 2, 1]],
        [[5, 1, 5, 2, 1]],
        [ints(rnd, 12, 1, 99)],
        [ints(rnd, 20, 1, 9)],
      ];
    },
    expected: (a: number[]) => [...a].sort((x, y) => x - y),
  },
  {
    id: 'binary',
    fn: 'binarySearch',
    starter: `function binarySearch(a, x) {
  // a is sorted. Return the index of x, or -1 when it is missing.
  // Look at the middle, then keep only the half that can hold x.
  return -1;
}`,
    solution: `function binarySearch(a, x) {
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === x) return mid;
    if (a[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 37 + 2);
      const a = distinctSorted(rnd, 15);
      return [
        [[], 3],
        [[4], 4],
        [[4], 5],
        [a, a[0]],
        [a, a.at(-1)],
        [a, a[7]],
        [a, 0],
        [a, 100],
        [a, (a[3] ?? 0) + 0.5],
      ];
    },
    expected: (a: number[], x: number) => a.indexOf(x),
  },
  {
    id: 'stack',
    fn: 'balanced',
    starter: `function balanced(s) {
  // True when every ( [ { is closed by the matching ) ] } in the right order.
  // A stack remembers the brackets still open.
  return true;
}`,
    solution: `function balanced(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const open = [];
  for (const c of s) {
    if (c === '(' || c === '[' || c === '{') open.push(c);
    else if (c in pairs && open.pop() !== pairs[c]) return false;
  }
  return open.length === 0;
}`,
    cases: () => [['']].concat(['()', '([]{})', '(]', '((', '))', '{[()()]}', '([)]', 'a(b)c', '}{'].map((s) => [s])),
    expected: (s: string) => {
      let prev = '';
      let cur = s.replace(/[^()[\]{}]/g, '');
      while (cur !== prev) {
        prev = cur;
        cur = cur.replace(/\(\)|\[\]|\{\}/g, '');
      }
      return cur === '';
    },
  },
  {
    id: 'lcs',
    fn: 'lcsLength',
    starter: `function lcsLength(a, b) {
  // The length of the longest common subsequence of the two words.
  // Fill a table: cell (i, j) is the answer for the first i letters of a and j of b.
  return 0;
}`,
    solution: `function lcsLength(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
    }
  }
  return t[a.length][b.length];
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 41 + 3);
      const word = (n: number): string => Array.from({ length: n }, () => 'ABCD'[Math.floor(rnd() * 4)]).join('');
      return [
        ['', 'ABC'],
        ['ABC', 'ABC'],
        ['ABC', 'DEF'],
        ['ABCBDAB', 'BDCABA'],
        [word(8), word(9)],
        [word(12), word(6)],
      ];
    },
    expected: lcsLength,
  },
  {
    id: 'activity',
    fn: 'maxActivities',
    starter: `function maxActivities(acts) {
  // acts is a list of [start, end]. Return how many can share one room
  // with no overlap (one may start the moment another ends).
  return 0;
}`,
    solution: `function maxActivities(acts) {
  const byEnd = [...acts].sort((p, q) => p[1] - q[1]);
  let count = 0;
  let free = -Infinity;
  for (const [start, end] of byEnd) {
    if (start < free) continue;
    count++;
    free = end;
  }
  return count;
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 43 + 4);
      const random = (): [number, number][] =>
        Array.from({ length: 9 }, () => {
          const s = Math.floor(rnd() * 20);
          return [s, s + 1 + Math.floor(rnd() * 5)];
        });
      return [
        [[]],
        [[[1, 2]]],
        [
          [
            [1, 3],
            [3, 5],
          ],
        ],
        [
          [
            [0, 10],
            [1, 2],
            [3, 4],
          ],
        ],
        [random()],
        [random()],
      ];
    },
    expected: bestCount,
  },
  {
    id: 'kmp',
    fn: 'countMatches',
    starter: `function countMatches(text, pattern) {
  // How many times pattern appears in text, overlaps included.
  // KMP never reads a letter of the text twice; a simple search is a fine first step.
  return 0;
}`,
    solution: `function countMatches(text, pattern) {
  if (pattern.length === 0) return 0;
  const fail = [0];
  for (let i = 1, k = 0; i < pattern.length; i++) {
    while (k > 0 && pattern[i] !== pattern[k]) k = fail[k - 1];
    if (pattern[i] === pattern[k]) k++;
    fail[i] = k;
  }
  let count = 0;
  for (let i = 0, k = 0; i < text.length; i++) {
    while (k > 0 && text[i] !== pattern[k]) k = fail[k - 1];
    if (text[i] === pattern[k]) k++;
    if (k === pattern.length) {
      count++;
      k = fail[k - 1];
    }
  }
  return count;
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 47 + 5);
      const text = Array.from({ length: 30 }, () => 'AB'[Math.floor(rnd() * 2)]).join('');
      return [
        ['', 'A'],
        ['AAAA', 'AA'],
        ['ABABDABACDABABCABAB', 'ABABCABAB'],
        ['HELLO', 'XYZ'],
        [text, 'ABA'],
        [text, 'BB'],
      ];
    },
    expected: (text: string, pattern: string) => {
      if (!pattern) return 0;
      let n = 0;
      for (let i = 0; i + pattern.length <= text.length; i++) if (text.startsWith(pattern, i)) n++;
      return n;
    },
  },
];

export const challenge = (id: string): Challenge | undefined => CHALLENGES.find((c) => c.id === id);

export interface CaseResult {
  args: unknown[];
  expected: unknown;
  /** What the code returned, or null when it threw. */
  got: unknown;
  error: string | null;
  pass: boolean;
}

/** Compares results as JSON, which is how they come back from the sandbox. */
export const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Turns the sandbox's raw results into checked cases. */
export function check(
  c: Challenge,
  cases: unknown[][],
  results: readonly { ok: boolean; value?: unknown; error?: string }[],
): CaseResult[] {
  return cases.map((args, i) => {
    const r = results[i];
    const expected = JSON.parse(JSON.stringify((c.expected as (...a: unknown[]) => unknown)(...structuredClone(args))));
    const got = r?.ok ? (r.value ?? null) : null;
    const error = r && !r.ok ? (r.error ?? 'error') : null;
    return { args, expected, got, error, pass: error === null && same(got, expected) };
  });
}
