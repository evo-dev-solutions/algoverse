import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transformSync } from 'esbuild';
import { LISTINGS, exampleLines, lineFor, parseListing, show, stepKeys, tokenize } from '../../src/listings';
import { CircularQueue, Deque, LinkedList, Stack } from '../../src/structures';
import { ChainedHashTable } from '../../src/hashtable';
import { OpenHashTable } from '../../src/hashtable-open';
import { MinHeap } from '../../src/priority-queue';
import { BinarySearchTree } from '../../src/bst';
import { AvlTree } from '../../src/avl';
import { Trie } from '../../src/trie';
import { runDemo, type DemoStep } from '../../src/structure-demo';
import { SEARCHES, SORTS, type ArrayStep } from '../../src/sorting';
import { ADVANCED_SEARCHES, lowerBound } from '../../src/search-advanced';
import { bestWindow, pairSum } from '../../src/two-pointers';
import { LINEAR_SORTS } from '../../src/sorting-linear';
import {
  WORD_PAIRS,
  coinChange,
  editDistance,
  fibonacci,
  floydWarshall,
  knapsack,
  lcs,
  longestIncreasing,
  maxSubarray,
  randomGains,
  randomCoins,
  randomItems,
  randomSequence,
  type DpStep,
  type Item,
} from '../../src/dp';
import { queens, type QueensStep } from '../../src/backtracking';
import { KMP_PAIRS, kmp, type KmpStep } from '../../src/text-search';
import { NETWORK_ALGOS, makeNet, name, type NetStep } from '../../src/network';
import { growth, type GrowthStep } from '../../src/growth';
import { UnionFind, ufDemo, type UfStep } from '../../src/union-find';
import { fibCalls, type RecStep } from '../../src/recursion';
import { FenwickTree, fenwickDemo, type FwStep } from '../../src/fenwick';
import { BloomFilter, bloomDemo, type BlStep } from '../../src/bloom';
import { SegmentTree, segmentDemo, type SegStep } from '../../src/segment-tree';
import { GREEDY_ALGOS, huffman, makeActivities, type GreedyStep, type HuffStep } from '../../src/greedy';
import { mulberry32 } from '../../src/rng';
import { TOPICS } from '../../src/catalog';
import { GRAPHS, makeGrid, type GraphStep, type Grid } from '../../src/graphs';

// Each listing is real code: it is compiled and run here on many inputs and must return what the traced algorithm
// finds. Then every step of those traces must have a line to light, and every marker in a listing must be used by
// some step, so the code shown and the animation stay the same algorithm.

type AnyStep =
  | ArrayStep
  | DpStep
  | QueensStep
  | KmpStep
  | NetStep
  | GraphStep
  | DemoStep
  | GreedyStep
  | HuffStep
  | GrowthStep
  | UfStep
  | RecStep
  | FwStep
  | BlStep
  | SegStep;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...args: any[]) => unknown;

function load(id: string): Fn {
  const listing = LISTINGS[id];
  assert.ok(listing, `no listing for ${id}`);
  const js = transformSync(listing.source, { loader: 'ts' }).code;
  return new Function(`${js}\nreturn ${listing.fn};`)() as Fn;
}

/** A class listing, ready to construct. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const loadClass = (id: string): new (...args: any[]) => Record<string, Fn> =>
  load(id) as unknown as new (...args: unknown[]) => Record<string, Fn>;

const rnd = mulberry32(20261206);
const int = (lo: number, hi: number): number => lo + Math.floor(rnd() * (hi - lo + 1));
const arrays = (count: number): number[][] =>
  Array.from({ length: count }, () => Array.from({ length: int(0, 12) }, () => int(1, 20)));
const word = (letters: string, max: number): string =>
  Array.from({ length: int(0, max) }, () => letters[int(0, letters.length - 1)]).join('');

/** For each topic: the traces of many inputs, after checking the listing returns the same answer on each. */
const traces = new Map<string, AnyStep[][]>();
const record = (id: string, steps: AnyStep[]): void => {
  const list = traces.get(id) ?? [];
  list.push(steps);
  traces.set(id, list);
};

const isIndex = (k: string | symbol): k is string => typeof k === 'string' && /^\d+$/.test(k);

/**
 * Watches an array while a listing works on it: every value is boxed so each comparison (which reads two values)
 * is counted, and the array counts its index reads, its writes, and the writes that put a different value there.
 */
function watched(values: readonly number[]) {
  const counts = { compares: 0, reads: 0, writes: 0, changes: 0 };
  const boxes = values.map((v) => ({
    v,
    valueOf(): number {
      counts.compares += 0.5;
      return v;
    },
  }));
  const array = new Proxy(boxes, {
    get(target, k, receiver) {
      if (isIndex(k)) counts.reads++;
      return Reflect.get(target, k, receiver);
    },
    set(target, k, value, receiver) {
      if (isIndex(k)) {
        counts.writes++;
        if (target[Number(k)] !== value) counts.changes++;
      }
      return Reflect.set(target, k, value, receiver);
    },
  });
  return { array, counts, result: (): number[] => boxes.map((b) => b.v) };
}

const count = (steps: readonly ArrayStep[], action: ArrayStep['action']): number =>
  steps.filter((st) => st.action === action).length;

for (const id of Object.keys(SORTS) as (keyof typeof SORTS)[]) {
  test(`listing ${id} sorts like the traced ${id}, with the same comparisons and moves`, () => {
    const run = load(id);
    // Sorted and reversed runs too: they are where quicksort's pivots go bad and IntroSort switches to heap sort.
    const ramp = Array.from({ length: 12 }, (_, i) => i + 1);
    for (const values of [...arrays(80), ramp, [...ramp].reverse()]) {
      const trace = SORTS[id](values);
      const w = watched(values);
      run(w.array);
      const what = `${id} on ${values.join(',') || 'nothing'}`;
      assert.deepEqual(w.result(), trace.steps.at(-1)?.values, what);
      assert.equal(w.counts.compares, count(trace.steps, 'compare'), `comparisons, ${what}`);
      // Merge sort writes values back one at a time; the others swap pairs (a swap of a value with itself is no step).
      if (id === 'merge') assert.equal(w.counts.writes, count(trace.steps, 'write'), `writes, ${what}`);
      // Timsort does both: each swap writes two places, each merge write one.
      else if (id === 'tim')
        assert.equal(w.counts.writes, 2 * count(trace.steps, 'swap') + count(trace.steps, 'write'), `moves, ${what}`);
      else assert.equal(w.counts.changes / 2, count(trace.steps, 'swap'), `swaps, ${what}`);
      record(id, trace.steps);
    }
  });
}

for (const id of Object.keys(LINEAR_SORTS) as (keyof typeof LINEAR_SORTS)[]) {
  test(`listing ${id} sorts like the traced ${id}, reading and writing the same number of values`, () => {
    const run = load(id);
    for (const values of arrays(80)) {
      const trace = LINEAR_SORTS[id](values);
      const w = watched(values);
      run(w.array);
      const what = `${id} on ${values.join(',') || 'nothing'}`;
      assert.deepEqual(w.result(), trace.steps.at(-1)?.values, what);
      // These sorts never compare two values: each read of the array is one step, and so is each write.
      assert.equal(w.counts.reads, count(trace.steps, 'compare'), `reads, ${what}`);
      assert.equal(w.counts.writes, count(trace.steps, 'write'), `writes, ${what}`);
      record(id, trace.steps);
    }
  });
}

const ALL_SEARCHES = { ...SEARCHES, ...ADVANCED_SEARCHES };
for (const id of Object.keys(ALL_SEARCHES) as (keyof typeof ALL_SEARCHES)[]) {
  test(`listing ${id} finds what the traced ${id} finds, looking at the same number of values`, () => {
    const run = load(id);
    for (const raw of arrays(120)) {
      const values = id === 'linear' ? raw : [...new Set(raw)].sort((x, y) => x - y);
      const target = rnd() < 0.7 && values.length ? (values[int(0, values.length - 1)] ?? 0) : int(1, 20);
      const trace = ALL_SEARCHES[id](values, target);
      let reads = 0;
      const array = new Proxy([...values], {
        get(t, k, r) {
          if (isIndex(k)) reads++;
          return Reflect.get(t, k, r);
        },
      });
      const what = `${id} for ${target} in ${values.join(',')}`;
      assert.equal(run(array, target), trace.result, what);
      // Interpolation search also reads both ends of the range to make its guess; the trace counts only the guesses.
      if (id !== 'interpolation') assert.equal(reads, count(trace.steps, 'compare'), `values looked at, ${what}`);
      record(id, trace.steps);
    }
  });
}

test('listing lower lands where the traced lower bound lands, with repeats, reading one value per step', () => {
  const run = load('lower');
  for (const raw of arrays(120)) {
    const values = [...raw].sort((x, y) => x - y);
    const target = int(0, 21);
    const trace = lowerBound(values, target);
    let reads = 0;
    const array = new Proxy([...values], {
      get(t, k, r) {
        if (isIndex(k)) reads++;
        return Reflect.get(t, k, r);
      },
    });
    const what = `lower bound of ${target} in ${values.join(',')}`;
    assert.equal(run(array, target), trace.result, what);
    assert.equal(reads, count(trace.steps, 'compare'), `values read, ${what}`);
    record('lower', trace.steps);
  }
});

test('listing pair finds the pair the traced two pointers find, reading two values per look', () => {
  const run = load('pair');
  for (const raw of arrays(120)) {
    const values = [...raw].sort((x, y) => x - y);
    const target = rnd() < 0.7 && values.length > 1 ? (values[0] ?? 0) + (values[int(1, values.length - 1)] ?? 0) : int(2, 40);
    const trace = pairSum(values, target);
    let reads = 0;
    const array = new Proxy([...values], {
      get(t, k, r) {
        if (isIndex(k)) reads++;
        return Reflect.get(t, k, r);
      },
    });
    const what = `pair for ${target} in ${values.join(',')}`;
    assert.equal(run(array, target), trace.result, what);
    const looks = trace.steps.filter((s) => s.action === 'compare' || s.action === 'found').length;
    assert.equal(reads, 2 * looks, `values read, ${what}`);
    record('pair', trace.steps);
  }
});

test('listing window finds the window the traced slide finds, reading k values then two per slide', () => {
  const run = load('window');
  for (const values of arrays(120)) {
    const k = int(1, 6);
    const trace = bestWindow(values, k);
    let reads = 0;
    const array = new Proxy([...values], {
      get(t, key, r) {
        if (isIndex(key)) reads++;
        return Reflect.get(t, key, r);
      },
    });
    const what = `window of ${k} in ${values.join(',')}`;
    assert.equal(run(array, k), trace.result, what);
    const w = Math.min(k, values.length);
    assert.equal(reads, values.length ? w + 2 * (values.length - w) : 0, `values read, ${what}`);
    record('window', trace.steps);
  }
});

const wordPairs = (): [string, string][] => [
  ...WORD_PAIRS.map(([a, b]): [string, string] => [a, b]),
  ['', 'ABC'],
  ['XYZ', 'ABC'],
  ...Array.from({ length: 40 }, (): [string, string] => [word('ABC', 7), word('ABC', 7)]),
];

test('listing lcs returns the subsequence the traced table walks back to', () => {
  const run = load('lcs');
  for (const [a, b] of wordPairs()) {
    const trace = lcs(a, b);
    const letters = trace.steps.at(-1)?.picks.map(([i]) => a[i - 1]) ?? [];
    const s = run(a, b) as string;
    assert.equal(s, letters.reverse().join(''), `${a} / ${b}`);
    assert.equal(s.length, trace.answer);
    record('lcs', trace.steps);
  }
});

test('listing edit returns the edits the traced table walks back to', () => {
  const run = load('edit');
  for (const [a, b] of wordPairs()) {
    const trace = editDistance(a, b);
    const kinds = trace.steps
      .filter((st) => /^tr_dp_ed_(replace|delete|insert)$/.test(st.say.key))
      .map((st) => st.say.key.replace('tr_dp_ed_', ''))
      .reverse();
    const edits = run(a, b) as string[];
    assert.equal(edits.length, trace.answer, `${a} / ${b}`);
    assert.deepEqual(
      edits.map((e) => e.split(' ')[0]),
      kinds,
    );
    record('edit', trace.steps);
  }
});

test('listing knapsack takes the items the traced table walks back to', () => {
  const run = load('knapsack');
  const cases: { items: Item[]; capacity: number }[] = [
    ...Array.from({ length: 40 }, (_, seed) => randomItems(seed + 1)),
    { items: [{ w: 9, v: 4 }], capacity: 8 },
    { items: [], capacity: 5 },
  ];
  for (const { items, capacity } of cases) {
    const trace = knapsack(items, capacity);
    const picked = (trace.steps.at(-1)?.picks.map(([i]) => i) ?? []).reverse();
    const chosen = run(items, capacity) as number[];
    assert.deepEqual(chosen, picked);
    assert.equal(
      chosen.reduce((sum, i) => sum + (items[i - 1]?.v ?? 0), 0),
      trace.answer,
    );
    record('knapsack', trace.steps);
  }
});

test('listing coins returns the coins the traced table walks back through', () => {
  const run = load('coins');
  const cases = [
    ...Array.from({ length: 60 }, (_, seed) => randomCoins(seed + 1)),
    { coins: [2, 5], amount: 3 },
    { coins: [4], amount: 9 },
  ];
  for (const { coins, amount } of cases) {
    const trace = coinChange(coins, amount);
    const cols = (trace.steps.at(-1)?.picks ?? []).map(([, a]) => a);
    const used = cols.map((a, i) => a - (cols[i + 1] ?? 0));
    assert.deepEqual(run(coins, amount), used, `${coins.join(',')} / ${amount}`);
    record('coins', trace.steps);
  }
});

test('listing lis returns the values the traced table walks back through', () => {
  const run = load('lis');
  const cases = [...Array.from({ length: 60 }, (_, seed) => randomSequence(seed + 1)), [5], [4, 3, 2, 1], [2, 2, 2], [1, 2, 3]];
  for (const a of cases) {
    const trace = longestIncreasing(a);
    const picked = (trace.steps.at(-1)?.picks ?? []).map(([, i]) => a[i]).reverse();
    assert.deepEqual(run([...a]), picked, a.join(','));
    assert.equal(picked.length, trace.answer);
    record('lis', trace.steps);
  }
});

test('listing kadane returns the run the traced table walks back through', () => {
  const run = load('kadane');
  const cases = [...Array.from({ length: 60 }, (_, seed) => randomGains(seed + 1)), [5], [-4, -2, -7], [3, -3, 3], [0, 0]];
  for (const a of cases) {
    const trace = maxSubarray(a);
    const picked = (trace.steps.at(-1)?.picks ?? []).map(([, i]) => a[i]).reverse();
    assert.deepEqual(run([...a]), picked, a.join(','));
    assert.equal(
      picked.reduce((s: number, x) => s + (x ?? 0), 0),
      trace.answer,
    );
    record('kadane', trace.steps);
  }
});

test('listing fib returns the last cell of the traced table', () => {
  const run = load('fib');
  for (let n = 2; n <= 30; n++) {
    const trace = fibonacci(n);
    assert.equal(run(n), trace.answer, `n = ${n}`);
    record('fib', trace.steps);
  }
});

test('listing floyd returns the traced final table', () => {
  const run = load('floyd');
  for (let seed = 1; seed <= 40; seed++) {
    const net = makeNet(seed, true, true);
    const n = net.pos.length;
    const trace = floydWarshall(n, net.edges, name);
    assert.deepEqual(run(n, net.edges), trace.steps.at(-1)?.table, `seed ${seed}`);
    record('floyd', trace.steps);
  }
});

test('listing queens places the queens where the traced search does', () => {
  const run = load('queens');
  for (let n = 1; n <= 8; n++) {
    const trace = queens(n);
    assert.deepEqual(run(n), trace.solution, `n = ${n}`);
    record('queens', trace.steps);
  }
});

/** A string that counts how often its letters are read. */
function countedText(s: string): { text: string; reads: () => number } {
  let n = 0;
  const text = new Proxy(new String(s), {
    get(t, k) {
      if (isIndex(k)) n++;
      const v = Reflect.get(t, k, t) as unknown;
      return typeof v === 'function' ? v.bind(t) : v;
    },
  }) as unknown as string;
  return { text, reads: () => n };
}

test('listing kmp finds the matches the traced search finds, with the same letter comparisons', () => {
  const run = load('kmp');
  const pairs: [string, string][] = [
    ...KMP_PAIRS.map(([a, b]): [string, string] => [a, b]),
    ...Array.from({ length: 50 }, (): [string, string] => [word('AB', 20), word('AB', 4)]),
  ];
  for (const [text, pattern] of pairs) {
    const trace = kmp(text, pattern);
    const t = countedText(text);
    const p = countedText(pattern);
    assert.deepEqual(run(t.text, p.text), trace.matches, `${pattern} in ${text}`);
    // A table comparison reads two pattern letters; a search comparison reads one text letter and one pattern letter.
    if (pattern.length) {
      const search = t.reads();
      const table = (p.reads() - search) / 2;
      assert.equal(table + search, trace.comparisons, `comparisons, ${pattern} in ${text}`);
    }
    record('kmp', trace.steps);
  }
});

/** A grid as the listings take it: one string per row, a digit (the cost of entering) or '#' for a wall. */
const rowsOf = (g: Grid): string[] =>
  Array.from({ length: g.h }, (_, y) =>
    Array.from({ length: g.w }, (_, x) => (g.wall[y * g.w + x] ? '#' : String(g.cost[y * g.w + x]))).join(''),
  );

for (const id of Object.keys(GRAPHS) as (keyof typeof GRAPHS)[]) {
  test(`listing ${id} finds the path the traced ${id} finds, looking at the same cells`, () => {
    const run = load(id);
    for (let seed = 1; seed <= 60; seed++) {
      const g = makeGrid(int(2, 12), int(2, 8), seed, seed % 3 === 0 ? 0.4 : 0.22);
      const trace = GRAPHS[id](g);
      const rows = rowsOf(g);
      let reads = 0;
      const watchedRows = new Proxy(rows, {
        get(t, k, r) {
          if (isIndex(k)) reads++;
          return Reflect.get(t, k, r);
        },
      });
      assert.deepEqual(run(watchedRows), trace.path, `${id}, seed ${seed}`);
      // The listing reads a row once for its width, once per neighbour inside the grid of each visited cell,
      // and (Dijkstra) once more for the cost of each open neighbour not yet done.
      let expected = 1;
      for (const st of trace.steps) {
        if (st.action !== 'visit' || st.current === null) continue;
        const v = st.current;
        const x = v % g.w;
        const inside = [x > 0, x < g.w - 1, v >= g.w, v + g.w < g.w * g.h].filter(Boolean).length;
        expected += inside;
        if (id === 'dijkstra' || id === 'astar') {
          const near = [x > 0 ? v - 1 : -1, x < g.w - 1 ? v + 1 : -1, v - g.w, v + g.w];
          expected += near.filter((u) => u >= 0 && u < g.w * g.h && !g.wall[u] && !st.visited.includes(u)).length;
        }
      }
      assert.equal(reads, expected, `cells looked at, ${id}, seed ${seed}`);
      record(id, trace.steps);
    }
  });
}

/**
 * Structures: random operations run on the traced structure and on the listing's class must return the same
 * thing every time. The traces of those runs, and of the demo the page plays, must light a line at every step.
 */
const STRUCTURES = {
  stack: {
    make: () => new Stack(4),
    args: [4],
    ops: (): [string, ...unknown[]] => (rnd() < 0.5 ? ['push', int(1, 9)] : rnd() < 0.7 ? ['pop'] : ['peek']),
  },
  queue: {
    make: () => new CircularQueue(4),
    args: [4],
    ops: (): [string, ...unknown[]] => (rnd() < 0.55 ? ['enqueue', int(1, 9)] : ['dequeue']),
  },
  deque: {
    make: () => new Deque(4),
    args: [4],
    ops: (): [string, ...unknown[]] => {
      const r = rnd();
      return r < 0.3 ? ['pushFront', int(1, 9)] : r < 0.6 ? ['pushBack', int(1, 9)] : r < 0.8 ? ['popFront'] : ['popBack'];
    },
  },
  list: {
    make: () => new LinkedList(),
    args: [],
    ops: (): [string, ...unknown[]] => {
      const r = rnd();
      const v = int(1, 6);
      return r < 0.3 ? ['insertTail', v] : r < 0.5 ? ['insertHead', v] : r < 0.75 ? ['find', v] : ['delete', v];
    },
  },
  hash: {
    make: () => new ChainedHashTable(4),
    args: [4],
    ops: (): [string, ...unknown[]] => {
      const r = rnd();
      const v = int(-6, 30);
      return r < 0.5 ? ['set', v] : r < 0.8 ? ['has', v] : ['delete', v];
    },
  },
  open: {
    make: () => new OpenHashTable(8),
    args: [8],
    ops: (): [string, ...unknown[]] => {
      const r = rnd();
      const v = int(-6, 40);
      return r < 0.45 ? ['set', v] : r < 0.75 ? ['has', v] : ['delete', v];
    },
  },
  pq: {
    make: () => new MinHeap(),
    args: [],
    ops: (): [string, ...unknown[]] => (rnd() < 0.55 ? ['insert', int(1, 30)] : rnd() < 0.8 ? ['extractMin'] : ['peek']),
  },
  bst: {
    make: () => new BinarySearchTree(),
    args: [],
    ops: (): [string, ...unknown[]] => {
      const r = rnd();
      const v = int(1, 15);
      return r < 0.45 ? ['insert', v] : r < 0.7 ? ['has', v] : r < 0.92 ? ['delete', v] : ['inorder'];
    },
  },
  avl: {
    make: () => new AvlTree(),
    args: [],
    ops: (): [string, ...unknown[]] => (rnd() < 0.7 ? ['insert', int(1, 40)] : ['has', int(1, 40)]),
  },
  trie: {
    make: () => new Trie(),
    args: [],
    ops: (): [string, ...unknown[]] => {
      const w = Array.from({ length: int(0, 3) }, () => (rnd() < 0.5 ? 'A' : 'B')).join('');
      const r = rnd();
      return r < 0.45 ? ['insert', w] : r < 0.75 ? ['has', w] : ['startsWith', w];
    },
  },
} as const;

/** Fields the listing and the traced structure both keep, compared after every operation (TypeScript's private
 * fields are plain properties at run time). The linked list is left out: the listing links real nodes. */
/** Runs that random operations rarely produce. Open addressing: four tombstones and four keys fill all eight
 * slots, so the next new key has no empty slot to stop at and must reuse the first tombstone. */
const SCRIPTS: Partial<Record<keyof typeof STRUCTURES, [string, ...unknown[]][][]>> = {
  open: [
    [
      ...[0, 1, 2, 3].map((v): [string, number] => ['set', v]),
      ...[0, 1, 2, 3].map((v): [string, number] => ['delete', v]),
      ...[4, 5, 6, 7].map((v): [string, number] => ['set', v]),
      ['set', 8],
      ['has', 8],
    ],
  ],
};

const SAME_STATE: Partial<Record<keyof typeof STRUCTURES, readonly string[]>> = {
  stack: ['values'],
  queue: ['slots', 'front', 'count'],
  deque: ['slots', 'front', 'count'],
  hash: ['buckets', 'size'],
  open: ['slots', 'dead', 'count'],
  pq: ['heap'],
  bst: ['root'],
  avl: ['root'],
};

for (const id of Object.keys(STRUCTURES) as (keyof typeof STRUCTURES)[]) {
  test(`listing ${id} answers every operation as the traced ${id} does`, () => {
    const Listed = loadClass(id);
    const { make, args, ops } = STRUCTURES[id];
    const runs: [string, ...unknown[]][][] = [
      ...Array.from({ length: 40 }, () => Array.from({ length: 25 }, ops)),
      ...(SCRIPTS[id] ?? []),
    ];
    for (const run of runs) {
      const traced = make() as unknown as Record<string, Fn> & { trace(): AnyStep[] | { steps: AnyStep[] } };
      const listed = new Listed(...args);
      for (const [method, ...rest] of run) {
        const what = `${id}.${method}(${rest.join(', ')})`;
        assert.deepEqual(listed[method]?.(...rest), traced[method]?.(...rest), what);
        // Not only the same answers: the same insides, field by field, after every operation.
        for (const field of SAME_STATE[id] ?? []) {
          const mine = (listed as Record<string, unknown>)[field];
          const theirs = (traced as unknown as Record<string, unknown>)[field];
          assert.deepEqual(mine, theirs, `${field} after ${what}`);
        }
      }
      const t = traced.trace();
      record(id, Array.isArray(t) ? t : t.steps);
    }
    for (let seed = 1; seed <= 20; seed++) {
      const values = Array.from({ length: 12 }, () => int(1, 99));
      record(id, runDemo(id, values, values[int(0, 11)] ?? 1));
    }
  });
}

for (const id of Object.keys(NETWORK_ALGOS) as (keyof typeof NETWORK_ALGOS)[]) {
  test(`listing ${id} gives the result of the traced ${id}`, () => {
    const run = load(id);
    const which = NETWORK_ALGOS[id];
    for (let seed = 1; seed <= 40; seed++) {
      const net = makeNet(seed, which.directed, 'signed' in which && which.signed, 'cyclic' in which && which.cyclic);
      const trace = which.run(net);
      const last = trace.steps.at(-1);
      const expected =
        id === 'topo' || id === 'cycle'
          ? last?.order
          : id === 'scc'
            ? last?.labels.map((l) => Number(l) - 1)
            : id === 'flow'
              ? last?.total
              : id === 'bellman'
                ? last?.labels.map((l) => (l === '∞' ? Infinity : Number(l)))
                : last?.order.map((k) => net.edges[k]);
      assert.deepEqual(
        run(
          net.pos.length,
          trace.net.edges.map((e) => ({ ...e })),
        ),
        expected,
        `${id}, seed ${seed}`,
      );
      record(id, trace.steps);
    }
  });
}

for (const id of Object.keys(GREEDY_ALGOS) as (keyof typeof GREEDY_ALGOS)[]) {
  test(`listing ${id} gives the result of the traced ${id}`, () => {
    const run = load(id);
    for (let seed = 1; seed <= 60; seed++) {
      const acts = makeActivities(seed);
      const trace = GREEDY_ALGOS[id](acts);
      const kept = trace.steps.at(-1)?.kept.map((i) => acts[i]);
      assert.deepEqual(run(acts.map((a) => ({ ...a }))), kept, `${id}, seed ${seed}`);
      record(id, trace.steps);
    }
  });
}

test('listing recursion makes the calls the traced call tree shows, with and without memo', () => {
  const run = load('recursion');
  for (let n = 0; n <= 7; n++) {
    for (const memo of [false, true]) {
      const trace = fibCalls(n, memo);
      // Count the listing's calls by wrapping the Map it is given: every call checks it first.
      let checks = 0;
      const map = new Map<number, number>();
      const counted = memo
        ? new Proxy(map, {
            get(t, k) {
              if (k === 'has') checks++;
              const v = Reflect.get(t, k, t) as unknown;
              return typeof v === 'function' ? v.bind(t) : v;
            },
          })
        : null;
      assert.equal(run(n, counted), trace.value, `fib(${n}), memo ${memo}`);
      if (memo) assert.equal(checks, trace.calls, `calls, fib(${n})`);
      record('recursion', trace.steps);
    }
  }
});

test('listing fenwick answers every operation as the traced Fenwick tree does, with the same cells', () => {
  const Listing = loadClass('fenwick');
  for (let run = 0; run < 40; run++) {
    const n = int(1, 16);
    const mine = new Listing(n);
    const traced = new FenwickTree(n);
    for (let k = 0; k < 20; k++) {
      const r = rnd();
      const i = int(1, n);
      const j = int(i, n);
      const [op, args] = r < 0.5 ? ['add', [i, int(-5, 9)]] : r < 0.75 ? ['prefix', [i]] : ['rangeSum', [i, j]];
      const theirs = (traced as unknown as Record<string, Fn>)[op as string]?.(...(args as number[]));
      assert.deepEqual(mine[op as string]?.(...(args as number[])), theirs, `${op}(${(args as number[]).join(', ')})`);
      assert.deepEqual(
        (mine as unknown as Record<string, unknown>)['tree'],
        (traced as unknown as Record<string, unknown>)['tree'],
        `tree after ${op}`,
      );
    }
    record('fenwick', traced.trace());
  }
  for (let seed = 1; seed <= 10; seed++) record('fenwick', fenwickDemo(seed));
});

test('listing bloom answers every add and has as the traced filter does, with the same bits', () => {
  const Listing = loadClass('bloom');
  for (let run = 0; run < 40; run++) {
    const m = int(4, 24);
    const mine = new Listing(m);
    const traced = new BloomFilter(m);
    for (let k = 0; k < 20; k++) {
      const op = rnd() < 0.5 ? 'add' : 'has';
      const x = int(0, 120);
      const theirs = (traced as unknown as Record<string, Fn>)[op]?.(x);
      assert.deepEqual(mine[op]?.(x), theirs, `${op}(${x})`);
      assert.deepEqual((mine as unknown as Record<string, unknown>)['bits'], traced.bits, `bits after ${op}(${x})`);
    }
    record('bloom', traced.trace());
  }
  for (let seed = 1; seed <= 10; seed++) record('bloom', bloomDemo(seed));
});

test('listing segment answers every operation as the traced segment tree does, with the same nodes', () => {
  const Listing = loadClass('segment');
  for (let run = 0; run < 40; run++) {
    const values = Array.from({ length: int(1, 13) }, () => int(-5, 30));
    const n = values.length;
    const mine = new Listing([...values]);
    const traced = new SegmentTree(values);
    for (let k = 0; k < 20; k++) {
      const i = int(1, n);
      const j = int(i, n);
      const [op, args] = rnd() < 0.4 ? ['set', [i, int(-5, 30)]] : ['min', [i, j]];
      const theirs = (traced as unknown as Record<string, Fn>)[op as string]?.(...(args as number[]));
      assert.deepEqual(mine[op as string]?.(...(args as number[])), theirs, `${op}(${(args as number[]).join(', ')})`);
      assert.deepEqual(
        (mine as unknown as Record<string, unknown>)['tree'],
        (traced as unknown as Record<string, unknown>)['tree'],
        `tree after ${op}`,
      );
    }
    record('segment', traced.trace());
  }
  for (let seed = 1; seed <= 10; seed++) record('segment', segmentDemo(seed).steps);
});

test('listing uf answers every operation as the traced union-find does, with the same parent links', () => {
  const Listing = loadClass('uf');
  for (let run = 0; run < 40; run++) {
    const n = int(2, 9);
    const mine = new Listing(n);
    const traced = new UnionFind(n);
    for (let k = 0; k < 25; k++) {
      const r = rnd();
      const a = int(0, n - 1);
      const b = int(0, n - 1);
      const op = r < 0.5 ? 'union' : r < 0.8 ? 'connected' : 'find';
      const args = op === 'find' ? [a] : [a, b];
      const theirs = (traced as unknown as Record<string, Fn>)[op]?.(...args);
      assert.deepEqual(mine[op]?.(...args), theirs, `${op}(${args.join(', ')})`);
      for (const field of ['parent', 'size']) {
        assert.deepEqual(
          (mine as unknown as Record<string, unknown>)[field],
          (traced as unknown as Record<string, unknown>)[field],
          `${field} after ${op}`,
        );
      }
    }
    record('uf', traced.trace());
  }
  for (let seed = 1; seed <= 20; seed++) record('uf', ufDemo(seed));
});

test('listing growth counts what the traced growth counts, for every n', () => {
  const run = load('growth');
  const trace = growth([1, 2, 3, 5, 8, 13, 21, 34, 64, 100]);
  for (const p of trace.steps.at(-1)?.points ?? []) assert.deepEqual(run(p.n), p, `n = ${p.n}`);
  record('growth', trace.steps);
});

test('listing huffman gives the codes of the traced huffman', () => {
  const run = load('huffman');
  const letters = 'ABCDEFG';
  for (let seed = 1; seed <= 60; seed++) {
    const text = Array.from({ length: 4 + (seed % 20) }, (_, i) => letters[(seed * 7 + i * i * 3) % (2 + (seed % 6))]).join('');
    const trace = huffman(text);
    assert.deepEqual(run(text), trace.steps.at(-1)?.codes, text);
    record('huffman', trace.steps);
  }
});

test('every listing runs its own example to the result it shows', () => {
  for (const [id, listing] of Object.entries(LISTINGS)) {
    if (listing.calls) {
      const Made = loadClass(id);
      const obj = new Made(...listing.args);
      const results = listing.calls.steps.map(([method, ...args]) => obj[method]?.(...args));
      assert.deepEqual(results, listing.expected, id);
    } else {
      assert.deepEqual(load(id)(...structuredClone(listing.args)), listing.expected, id);
    }
  }
});

test('class examples print each call with its result', () => {
  assert.deepEqual(exampleLines(LISTINGS['stack']!).slice(0, 4), [
    'const stack = new Stack(3);',
    'stack.push(4); // → true',
    'stack.push(7); // → true',
    'stack.pop(); // → 7',
  ]);
  assert.deepEqual(exampleLines(LISTINGS['bubble']!), ['bubbleSort([5, 2, 9, 1]);', '// → [1, 2, 5, 9]']);
});

test('every traced step lights a line, and every marker is used by some step', () => {
  assert.deepEqual([...traces.keys()].sort(), Object.keys(LISTINGS).sort(), 'a topic was not traced');
  for (const [id, runs] of traces) {
    const parsed = parseListing(LISTINGS[id]?.source ?? '');
    const seen = new Set<string>();
    for (const steps of runs) {
      for (const step of steps) {
        const keys = stepKeys(step);
        for (const k of keys) if (k) seen.add(k);
        // A tag exists to point at one particular line, so it must not fall back to the general one.
        if ('tag' in step && step.tag) assert.ok(parsed.marks.has(step.tag), `${id}: no line marked @${step.tag}`);
        // The first step sets the scene and a structure's last step sums up the run: neither is a line of code.
        if (
          step.action === 'start' ||
          ((id in STRUCTURES || id === 'uf' || id === 'bloom' || id === 'fenwick' || id === 'segment') && step.action === 'done')
        )
          continue;
        assert.notEqual(lineFor(parsed, keys), null, `${id}: no line for ${keys.filter(Boolean).join(' / ')}`);
      }
    }
    for (const key of parsed.marks.keys()) assert.ok(seen.has(key), `${id}: marker @${key} is never reached`);
  }
});

test('every topic in the catalog has a listing, and every listing is a topic', () => {
  assert.deepEqual(TOPICS.map((tp) => tp.id).sort(), Object.keys(LISTINGS).sort());
});

test('parseListing removes the markers and keeps the words around them', () => {
  const parsed = parseListing('a();\nb(); // @x\nc(); // why @y @z\nd(); // plain words');
  assert.deepEqual(parsed.lines, ['a();', 'b();', 'c(); // why', 'd(); // plain words']);
  assert.deepEqual(
    [...parsed.marks],
    [
      ['x', 1],
      ['y', 2],
      ['z', 2],
    ],
  );
  assert.equal(lineFor(parsed, [undefined, 'nope', 'z']), 2);
  assert.equal(lineFor(parsed, ['nope']), null);
  for (const listing of Object.values(LISTINGS)) {
    for (const line of parseListing(listing.source).lines) assert.doesNotMatch(line, /@\w/);
  }
});

test('tokenize keeps every character and colours the parts of a line', () => {
  for (const listing of Object.values(LISTINGS)) {
    for (const line of parseListing(listing.source).lines) {
      assert.equal(
        tokenize(line)
          .map((t) => t.text)
          .join(''),
        line,
      );
    }
  }
  const kinds = tokenize("const x = f(10, 'a'); // note").filter((t) => t.text.trim());
  assert.deepEqual(
    kinds.map((t) => [t.text.trim(), t.kind]),
    [
      ['const', 'kw'],
      ['x', 'plain'],
      ['=', 'plain'],
      ['f', 'fn'],
      ['(', 'plain'],
      ['10', 'num'],
      [',', 'plain'],
      ["'a'", 'str'],
      [');', 'plain'],
      ['// note', 'com'],
    ],
  );
});

test('show prints values the way the example line does', () => {
  assert.equal(show([1, 'a', { w: 1, v: [2] }, null]), "[1, 'a', { w: 1, v: [2] }, null]");
  assert.equal(show(-1), '-1');
});
