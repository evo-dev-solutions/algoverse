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

/** A random grid of rows: '#' for a wall, else a digit (its cost) or '.', with the corners open. */
function randomGrid(rnd: () => number, w: number, h: number, digits: boolean): string[] {
  return Array.from({ length: h }, (_, r) =>
    Array.from({ length: w }, (_, c) => {
      const corner = (r === 0 && c === 0) || (r === h - 1 && c === w - 1);
      if (!corner && rnd() < 0.28) return '#';
      return digits ? String(1 + Math.floor(rnd() * 9)) : '.';
    }).join(''),
  );
}

/**
 * The cheapest cost from the top-left to the bottom-right cell, moving up, down, left or right, where entering a cell
 * costs `cost(ch)`; -1 when the goal cannot be reached. Found by relaxing every cell until nothing changes, which is
 * slow but shares no code with a breadth-first search or Dijkstra.
 */
function relaxGrid(rows: string[], cost: (ch: string) => number): number {
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  if (!h || !w) return -1;
  const open = (r: number, c: number): boolean => r >= 0 && c >= 0 && r < h && c < w && rows[r]?.[c] !== '#';
  const d = rows.map((row) => Array.from(row, () => Infinity));
  if (!open(0, 0)) return -1;
  (d[0] as number[])[0] = 0;
  for (let changed = true; changed; ) {
    changed = false;
    for (let r = 0; r < h; r++)
      for (let c = 0; c < w; c++) {
        if (!open(r, c)) continue;
        for (const [dr, dc] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const [pr, pc] = [r + dr, c + dc];
          if (!open(pr, pc)) continue;
          const via = (d[pr]?.[pc] ?? Infinity) + cost(rows[r]?.[c] ?? '.');
          if (via < (d[r]?.[c] ?? Infinity)) {
            (d[r] as number[])[c] = via;
            changed = true;
          }
        }
      }
  }
  const best = d[h - 1]?.[w - 1] ?? Infinity;
  return best === Infinity ? -1 : best;
}

function editDistanceMemo(a: string, b: string): number {
  const memo = new Map<string, number>();
  const go = (i: number, j: number): number => {
    if (i === a.length) return b.length - j;
    if (j === b.length) return a.length - i;
    const key = `${i},${j}`;
    const known = memo.get(key);
    if (known !== undefined) return known;
    const v = a[i] === b[j] ? go(i + 1, j + 1) : 1 + Math.min(go(i + 1, j + 1), go(i + 1, j), go(i, j + 1));
    memo.set(key, v);
    return v;
  };
  return go(0, 0);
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
  {
    id: 'insertion',
    fn: 'insertionSort',
    starter: `function insertionSort(a) {
  // Grow a sorted part on the left: take the next value and slide it left
  // past every bigger value, like sorting cards in your hand.
  return a;
}`,
    solution: `function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const v = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > v) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = v;
  }
  return a;
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 53 + 6);
      return [[[]], [[3, 1, 2]], [[1, 1, 1]], [[9, 8, 7, 6, 5]], [ints(rnd, 15, 1, 99)], [ints(rnd, 25, 1, 5)]];
    },
    expected: (a: number[]) => [...a].sort((x, y) => x - y),
  },
  {
    id: 'merge',
    fn: 'mergeSorted',
    starter: `function mergeSorted(a, b) {
  // a and b are each sorted. Return one sorted array with all their values,
  // taking the smaller front value each time: the heart of merge sort.
  return [];
}`,
    solution: `function mergeSorted(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 59 + 7);
      const sorted = (n: number): number[] => ints(rnd, n, 1, 50).sort((x, y) => x - y);
      return [
        [[], []],
        [[1, 3], []],
        [[], [2]],
        [
          [1, 4, 9],
          [2, 3, 10],
        ],
        [sorted(7), sorted(5)],
        [sorted(1), sorted(12)],
      ];
    },
    expected: (a: number[], b: number[]) => [...a, ...b].sort((x, y) => x - y),
  },
  {
    id: 'bfs',
    fn: 'fewestMoves',
    starter: `function fewestMoves(rows) {
  // rows is a list of strings: '.' is open, '#' is a wall. Return the fewest moves
  // (up, down, left, right) from the top-left to the bottom-right cell, or -1.
  // A breadth-first search reaches cells in order of distance.
  return -1;
}`,
    solution: `function fewestMoves(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const dist = rows.map((row) => Array.from(row, () => -1));
  dist[0][0] = 0;
  const queue = [[0, 0]];
  while (queue.length) {
    const [r, c] = queue.shift();
    for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (nr < 0 || nc < 0 || nr >= h || nc >= w) continue;
      if (rows[nr][nc] === '#' || dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[r][c] + 1;
      queue.push([nr, nc]);
    }
  }
  return dist[h - 1][w - 1];
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 61 + 8);
      return [
        [['.']],
        [['..', '..']],
        [['.#', '#.']],
        [['....', '###.', '....', '.###', '....']],
        ...Array.from({ length: 4 }, () => [randomGrid(rnd, 7, 5, false)]),
      ];
    },
    expected: (rows: string[]) => relaxGrid(rows, () => 1),
  },
  {
    id: 'dijkstra',
    fn: 'cheapestPath',
    starter: `function cheapestPath(rows) {
  // rows is a list of strings: a digit is the cost of entering that cell, '#' is a wall.
  // The start (top-left) is free. Return the cheapest total cost to the bottom-right cell, or -1.
  // Dijkstra: always expand the cheapest cell not yet final.
  return -1;
}`,
    solution: `function cheapestPath(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const dist = rows.map((row) => Array.from(row, () => Infinity));
  const done = rows.map((row) => Array.from(row, () => false));
  dist[0][0] = 0;
  for (;;) {
    let r = -1;
    let c = -1;
    for (let i = 0; i < h; i++)
      for (let j = 0; j < w; j++)
        if (!done[i][j] && dist[i][j] < Infinity && (r < 0 || dist[i][j] < dist[r][c])) [r, c] = [i, j];
    if (r < 0) break;
    done[r][c] = true;
    for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (nr < 0 || nc < 0 || nr >= h || nc >= w || rows[nr][nc] === '#') continue;
      const via = dist[r][c] + Number(rows[nr][nc]);
      if (via < dist[nr][nc]) dist[nr][nc] = via;
    }
  }
  const best = dist[h - 1][w - 1];
  return best === Infinity ? -1 : best;
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 67 + 9);
      return [
        [['1']],
        [['19', '11']],
        [['1#', '#1']],
        [['1999', '1111', '9991']],
        ...Array.from({ length: 4 }, () => [randomGrid(rnd, 7, 5, true)]),
      ];
    },
    expected: (rows: string[]) => relaxGrid(rows, (ch) => Number(ch)),
  },
  {
    id: 'edit',
    fn: 'editDistance',
    starter: `function editDistance(a, b) {
  // The fewest single-letter inserts, deletes and replacements that turn a into b.
  // Fill a table: cell (i, j) is the answer for the first i letters of a and j of b.
  return 0;
}`,
    solution: `function editDistance(a, b) {
  const t = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] : 1 + Math.min(t[i - 1][j - 1], t[i - 1][j], t[i][j - 1]);
    }
  }
  return t[a.length][b.length];
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 71 + 10);
      const word = (n: number): string => Array.from({ length: n }, () => 'ABC'[Math.floor(rnd() * 3)]).join('');
      return [
        ['', ''],
        ['', 'ABC'],
        ['KITTEN', 'SITTING'],
        ['FLAW', 'LAWN'],
        [word(7), word(6)],
        [word(9), word(9)],
      ];
    },
    expected: editDistanceMemo,
  },
  {
    id: 'knapsack',
    fn: 'bestValue',
    starter: `function bestValue(items, capacity) {
  // items is a list of [weight, value]; each can be taken once.
  // Return the best total value whose weight fits in capacity.
  return 0;
}`,
    solution: `function bestValue(items, capacity) {
  const best = new Array(capacity + 1).fill(0);
  for (const [w, v] of items) {
    for (let c = capacity; c >= w; c--) best[c] = Math.max(best[c], best[c - w] + v);
  }
  return best[capacity];
}`,
    cases: (seed) => {
      const rnd = mulberry32(seed * 73 + 11);
      const items = (n: number): [number, number][] =>
        Array.from({ length: n }, () => [1 + Math.floor(rnd() * 6), 1 + Math.floor(rnd() * 9)]);
      return [
        [[], 5],
        [[[3, 4]], 2],
        [[[3, 4]], 3],
        [
          [
            [1, 1],
            [3, 4],
            [4, 5],
            [5, 7],
          ],
          7,
        ],
        [items(6), 10],
        [items(8), 12],
      ];
    },
    expected: (items: [number, number][], capacity: number) => {
      let best = 0;
      for (let mask = 0; mask < 1 << items.length; mask++) {
        let w = 0;
        let v = 0;
        items.forEach(([iw, iv], i) => {
          if (mask & (1 << i)) {
            w += iw;
            v += iv;
          }
        });
        if (w <= capacity) best = Math.max(best, v);
      }
      return best;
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
