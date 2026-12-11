import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COIN_SETS,
  WORD_PAIRS,
  cleanWord,
  coinChange,
  editDistance,
  fibonacci,
  floydWarshall,
  greedyCoins,
  knapsack,
  lcs,
  longestIncreasing,
  maxSubarray,
  randomGains,
  randomItems,
  type DpTrace,
  type Item,
} from '../../src/dp';
import { TRACE_STRINGS, format } from '../../src/trace-text';
import { mulberry32 } from '../../src/rng';
import { makeNet, name, type Edge } from '../../src/network';

// Brute-force references, slow but obviously right on small inputs.

function isSubsequence(s: string, of: string): boolean {
  let k = 0;
  for (const ch of of) if (k < s.length && s[k] === ch) k++;
  return k === s.length;
}

/** Tries every subsequence of a. */
function bruteLcs(a: string, b: string): number {
  let best = 0;
  for (let mask = 0; mask < 1 << a.length; mask++) {
    let s = '';
    for (let i = 0; i < a.length; i++) if (mask & (1 << i)) s += a[i];
    if (s.length > best && isSubsequence(s, b)) best = s.length;
  }
  return best;
}

/** The textbook recursion, without memory. */
function bruteEdit(a: string, b: string): number {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (a[0] === b[0]) return bruteEdit(a.slice(1), b.slice(1));
  return 1 + Math.min(bruteEdit(a.slice(1), b.slice(1)), bruteEdit(a.slice(1), b), bruteEdit(a, b.slice(1)));
}

/** Tries every subset of items. */
function bruteKnapsack(items: readonly Item[], cap: number): number {
  let best = 0;
  for (let mask = 0; mask < 1 << items.length; mask++) {
    let w = 0;
    let v = 0;
    items.forEach((it, i) => {
      if (mask & (1 << i)) {
        w += it.w;
        v += it.v;
      }
    });
    if (w <= cap && v > best) best = v;
  }
  return best;
}

function randomWord(rnd: () => number, max: number, alphabet = 'ABCD'): string {
  const n = Math.floor(rnd() * (max + 1));
  return Array.from({ length: n }, () => alphabet[Math.floor(rnd() * alphabet.length)]).join('');
}

/** Checks the shape every table trace shares: one new cell per fill, read cells already known, a full table. */
function checkTable(trace: DpTrace, label: string): void {
  const { steps } = trace;
  assert.equal(steps[0]?.action, 'start', `${label}: starts with an explanation`);
  assert.equal(steps[1]?.action, 'base', `${label}: then fills the base cases`);
  assert.equal(steps.at(-1)?.action, 'done', `${label}: ends with the answer`);
  assert.equal(steps[0]?.table.flat().filter((v) => v !== null).length, 0, `${label}: the table starts empty`);
  for (let k = 1; k < steps.length; k++) {
    const prev = steps[k - 1];
    const step = steps[k];
    if (!prev || !step) continue;
    if (step.action !== 'fill') continue;
    const changed: [number, number][] = [];
    step.table.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v !== prev.table[r]?.[c]) changed.push([r, c]);
      }),
    );
    assert.deepEqual(changed, [step.cell], `${label}: step ${k} writes exactly its own cell`);
    for (const [r, c] of step.reads) {
      assert.notEqual(prev.table[r]?.[c], null, `${label}: step ${k} reads only cells already filled`);
    }
  }
  const last = steps.at(-1);
  assert.ok(last);
  assert.equal(last.table.flat().filter((v) => v === null).length, 0, `${label}: every cell is filled`);
  assert.equal(trace.cells, last.table.flat().length, `${label}: each cell is written once`);
  assert.equal(last.table.at(-1)?.at(-1), trace.answer, `${label}: the answer is the bottom-right cell`);
  assert.equal(trace.rows.length, last.table.length, `${label}: one label per row`);
  assert.equal(trace.cols.length, last.table[0]?.length, `${label}: one label per column`);
  for (const s of steps) {
    assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message, `${label}: caption matches`);
    assert.doesNotMatch(format(TRACE_STRINGS.fr[s.say.key], s.say.vars), /\{\w+\}/, `${label}: French caption filled`);
  }
}

test('longest common subsequence matches brute force and rebuilds a real common subsequence', () => {
  const rnd = mulberry32(11);
  const cases: [string, string][] = [...WORD_PAIRS.map(([a, b]) => [a, b] as [string, string]), ['', 'ABC'], ['ABC', 'XYZ']];
  for (let k = 0; k < 60; k++) cases.push([randomWord(rnd, 7), randomWord(rnd, 7)]);
  for (const [a, b] of cases) {
    const trace = lcs(a, b);
    checkTable(trace, `lcs(${a}, ${b})`);
    assert.equal(trace.answer, bruteLcs(a, b), `lcs(${a}, ${b})`);
    const done = trace.steps.at(-1);
    const s = trace.answer ? String(done?.say.vars['s']) : '';
    assert.equal(s.length, trace.answer);
    assert.ok(isSubsequence(s, a) && isSubsequence(s, b), `${s} is in both ${a} and ${b}`);
    assert.equal(done?.picks.length, trace.answer, 'one highlighted cell per shared letter');
  }
});

test('the classic examples give the textbook answers', () => {
  assert.equal(lcs('ABCBDAB', 'BDCABA').answer, 4);
  assert.equal(editDistance('KITTEN', 'SITTING').answer, 3);
  assert.equal(editDistance('SUNDAY', 'SATURDAY').answer, 3);
  assert.equal(editDistance('INTENTION', 'EXECUTION').answer, 5);
  assert.equal(editDistance('', 'ABC').answer, 3);
  assert.equal(editDistance('SAME', 'SAME').answer, 0);
});

test('edit distance matches the recursion, and its traceback is a real edit script', () => {
  const rnd = mulberry32(23);
  const cases: [string, string][] = [
    ['KITTEN', 'SITTING'],
    ['HORSE', 'ROSES'],
    ['', ''],
    ['A', ''],
  ];
  for (let k = 0; k < 60; k++) cases.push([randomWord(rnd, 5), randomWord(rnd, 5)]);
  for (const [a, b] of cases) {
    const trace = editDistance(a, b);
    checkTable(trace, `edit(${a}, ${b})`);
    assert.equal(trace.answer, bruteEdit(a, b), `edit(${a}, ${b})`);
    // Replay the traceback from the first letter: it must read a and write b, with exactly `answer` edits.
    const moves = trace.steps.filter((s) => s.action === 'trace').reverse();
    let read = '';
    let wrote = '';
    let edits = 0;
    for (const m of moves) {
      const x = String(m.say.vars['x'] ?? '');
      const y = String(m.say.vars['y'] ?? '');
      if (m.say.key === 'tr_dp_ed_keep') {
        read += x;
        wrote += x;
      } else if (m.say.key === 'tr_dp_ed_replace') {
        read += x;
        wrote += y;
        edits++;
      } else if (m.say.key === 'tr_dp_ed_delete') {
        read += x;
        edits++;
      } else if (m.say.key === 'tr_dp_ed_insert') {
        wrote += y;
        edits++;
      }
    }
    assert.equal(read, a, `the edits of ${a} → ${b} read ${a}`);
    assert.equal(wrote, b, `the edits of ${a} → ${b} write ${b}`);
    assert.equal(edits, trace.answer, 'one edit per unit of distance');
  }
});

test('0/1 knapsack matches brute force, and the chosen items fit and add up to the answer', () => {
  const rnd = mulberry32(5);
  for (let k = 0; k < 80; k++) {
    const n = 1 + Math.floor(rnd() * 6);
    const items = Array.from({ length: n }, () => ({ w: 1 + Math.floor(rnd() * 6), v: Math.floor(rnd() * 10) }));
    const cap = Math.floor(rnd() * 12);
    const trace = knapsack(items, cap);
    checkTable(trace, `knapsack #${k}`);
    assert.equal(trace.answer, bruteKnapsack(items, cap), `knapsack #${k}`);
    const done = trace.steps.at(-1);
    const chosen = done?.picks.map(([r]) => items[r - 1]) ?? [];
    const weight = chosen.reduce((s, it) => s + (it?.w ?? 0), 0);
    const value = chosen.reduce((s, it) => s + (it?.v ?? 0), 0);
    assert.ok(weight <= cap, 'the chosen items fit in the bag');
    assert.equal(value, trace.answer, 'the chosen items are worth the answer');
  }
});

test('the generated knapsack data is reproducible and in range', () => {
  assert.deepEqual(randomItems(3), randomItems(3));
  for (let seed = 1; seed < 30; seed++) {
    const { items, capacity } = randomItems(seed);
    assert.equal(items.length, 4);
    assert.equal(capacity, 8);
    for (const it of items) {
      assert.ok(it.w >= 1 && it.w <= 5);
      assert.ok(it.v >= 1 && it.v <= 9);
    }
  }
});

test('typed words keep letters only, in capitals, nine at most', () => {
  assert.equal(cleanWord('kitten'), 'KITTEN');
  assert.equal(cleanWord(' a-b c1 '), 'ABC');
  assert.equal(cleanWord('été'), 'ÉTÉ');
  assert.equal(cleanWord('abcdefghijklmnop'), 'ABCDEFGHI');
  assert.equal(cleanWord('123'), '');
});

test('fibonacci fills F(0)..F(n) with one addition per new cell', () => {
  const known = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610];
  for (let n = 2; n < known.length; n++) {
    const trace = fibonacci(n);
    assert.deepEqual(trace.steps.at(-1)?.table[0], known.slice(0, n + 1));
    assert.equal(trace.answer, known[n]);
    assert.equal(trace.cells, n + 1);
    assert.equal(trace.steps.filter((st) => st.action === 'fill').length, n - 1);
    // Naive recursion makes 2·F(n+1) − 1 calls; count them directly.
    const calls = (k: number): number => (k < 2 ? 1 : 1 + calls(k - 1) + calls(k - 2));
    assert.equal(trace.steps.at(-1)?.say.vars?.calls, calls(n));
  }
});

/** Cheapest costs from one node by relaxing every edge n − 1 times (Bellman-Ford), as an independent reference. */
function costsFrom(n: number, edges: readonly Edge[], from: number): number[] {
  const d = Array.from({ length: n }, (_, i) => (i === from ? 0 : Infinity));
  for (let round = 1; round < n; round++)
    for (const e of edges) d[e.v] = Math.min(d[e.v] ?? Infinity, (d[e.u] ?? Infinity) + e.w);
  return d;
}

test('floydWarshall agrees with Bellman-Ford run from every node', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const net = makeNet(seed, true, true);
    const n = net.pos.length;
    const trace = floydWarshall(n, net.edges, name);
    const final = trace.steps.at(-1)?.table;
    for (let i = 0; i < n; i++) assert.deepEqual(final?.[i], costsFrom(n, net.edges, i), `seed ${seed}, from ${name(i)}`);
    assert.equal(trace.answer, final?.[0]?.[n - 1]);
    assert.equal(trace.cells, n * n);
    // Each improving step lowers its cell and reads the two halves through k.
    for (const st of trace.steps.filter((x) => x.action === 'fill')) assert.equal(st.reads.length, 2);
  }
});

/** Fewest coins by trying every count of every coin, for small amounts. */
function bruteCoins(coins: readonly number[], amount: number): number {
  if (amount === 0) return 0;
  let best = Infinity;
  for (const c of coins) if (c <= amount) best = Math.min(best, 1 + bruteCoins(coins, amount - c));
  return best;
}

test('coinChange finds the fewest coins, and the coins it lists add up to the amount', () => {
  let beaten = 0;
  for (const coins of COIN_SETS) {
    for (let amount = 1; amount <= 16; amount++) {
      const trace = coinChange(coins, amount);
      assert.equal(trace.answer, bruteCoins(coins, amount), `${coins.join(',')} / ${amount}`);
      const picks = trace.steps.at(-1)?.picks ?? [];
      if (trace.answer === Infinity) {
        assert.equal(picks.length, 0);
        continue;
      }
      assert.equal(picks.length, trace.answer);
      const cols = picks.map(([, a]) => a);
      const used = cols.map((a, i) => a - (cols[i + 1] ?? 0));
      assert.equal(
        used.reduce((s, c) => s + c, 0),
        amount,
      );
      assert.ok(used.every((c) => coins.includes(c)));
      const greedy = greedyCoins(coins, amount);
      if (greedy === null || greedy > trace.answer) beaten++;
    }
  }
  assert.ok(beaten > 10, `largest-first loses often enough to teach something (${beaten})`);
  assert.equal(greedyCoins([1, 3, 4], 6), 3);
  assert.equal(coinChange([1, 3, 4], 6).answer, 2);
});

/** The longest strictly increasing subsequence length, by trying every subset of positions. */
function bruteIncreasing(a: readonly number[]): number {
  let best = 0;
  for (let mask = 0; mask < 1 << a.length; mask++) {
    const kept = a.filter((_, i) => mask & (1 << i));
    if (kept.every((x, i) => i === 0 || x > (kept[i - 1] ?? 0))) best = Math.max(best, kept.length);
  }
  return best;
}

test('longestIncreasing finds a longest strictly increasing subsequence', () => {
  const rnd = mulberry32(77);
  for (let k = 0; k < 120; k++) {
    const a = Array.from({ length: 1 + Math.floor(rnd() * 11) }, () => 1 + Math.floor(rnd() * 12));
    const trace = longestIncreasing(a);
    assert.equal(trace.answer, bruteIncreasing(a), a.join(','));
    const idx = (trace.steps.at(-1)?.picks ?? []).map(([, i]) => i).reverse();
    assert.equal(idx.length, trace.answer);
    idx.forEach((i, n) => {
      if (n > 0) assert.ok(i > (idx[n - 1] ?? -1) && (a[i] ?? 0) > (a[idx[n - 1] ?? 0] ?? 0), a.join(','));
    });
    assert.equal(trace.cells, a.length);
  }
});

test('maxSubarray finds the largest sum of consecutive values, and walks back over exactly that run', () => {
  const rnd = mulberry32(91);
  for (let k = 0; k < 200; k++) {
    const a = Array.from({ length: 1 + Math.floor(rnd() * 12) }, () => Math.floor(rnd() * 19) - 9);
    let brute = -Infinity;
    for (let i = 0; i < a.length; i++) {
      let s = 0;
      for (let j = i; j < a.length; j++) brute = Math.max(brute, (s += a[j] ?? 0));
    }
    const trace = maxSubarray(a);
    assert.equal(trace.answer, brute, a.join(','));
    const idx = (trace.steps.at(-1)?.picks ?? []).map(([, i]) => i).reverse();
    assert.ok(idx.length >= 1);
    idx.forEach((i, j) => j > 0 && assert.equal(i, (idx[j - 1] ?? 0) + 1, 'the run is made of neighbours'));
    assert.equal(
      idx.reduce((s, i) => s + (a[i] ?? 0), 0),
      brute,
    );
    // One fill per value: a single pass.
    assert.equal(trace.steps.filter((s) => s.action === 'fill').length, a.length);
  }
});

test('randomGains mixes gains and losses so that every seed both extends and starts again', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const a = randomGains(seed);
    assert.equal(a.length, 10);
    assert.ok(a.every((x) => Number.isInteger(x) && x >= -9 && x <= 9));
    assert.ok(a.some((x) => x > 0));
    const keys = maxSubarray(a).steps.map((st) => st.say.key);
    assert.ok(keys.filter((k) => k === 'tr_dp_ka_extend').length >= 2, `seed ${seed} extends`);
    assert.ok(keys.filter((k) => k === 'tr_dp_ka_restart').length >= 2, `seed ${seed} starts again`);
  }
  assert.ok(Array.from({ length: 20 }, (_, s) => randomGains(s + 1)).some((a) => a.some((x) => x < 0)));
});
