import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KEYED_QUIZZES, followers, nextKeyedQuestion, nextQuestion, record } from '../../src/quiz';
import { bellmanFord, findCycle, kruskal, makeNet, prim } from '../../src/network';
import { ufDemo } from '../../src/union-find';
import { fibCalls } from '../../src/recursion';
import { runDemo } from '../../src/structure-demo';
import { activitySelection, makeActivities } from '../../src/greedy';
import {
  coinChange,
  editDistance,
  knapsack,
  lcs,
  longestIncreasing,
  maxSubarray,
  randomGains,
  randomCoins,
  randomItems,
  randomSequence,
} from '../../src/dp';
import { DICTS } from '../../src/strings';
import { format, type Say } from '../../src/trace-text';
import { SEARCHES, SORTS } from '../../src/sorting';
import { LINEAR_SORTS } from '../../src/sorting-linear';
import { ADVANCED_SEARCHES, lowerBound } from '../../src/search-advanced';
import { bestWindow, pairSum } from '../../src/two-pointers';
import { randomArray } from '../../src/rng';

const DATA = [42, 7, 93, 18, 64, 3, 77, 51, 29, 86, 12, 55];
const SORTED = [...DATA].sort((a, b) => a - b);

test('bubble sort offers swap, keep comparing and done after a comparison', () => {
  const { steps } = SORTS.bubble(DATA);
  assert.deepEqual(followers(steps), ['compare', 'swap', 'done']);
});

test('binary search can keep looking, find the value or stop on a miss', () => {
  assert.deepEqual(followers(SEARCHES.binary(SORTED, 64).steps).sort(), ['compare', 'found'].sort());
  assert.deepEqual(followers(SEARCHES.binary(SORTED, 65).steps).sort(), ['compare', 'miss'].sort());
});

test('every question is asked on a comparison and its answer is the step that really follows', () => {
  const traces = [
    ...Object.values(SORTS).map((f) => f(DATA)),
    ...Object.values(LINEAR_SORTS).map((f) => f(DATA)),
    ...Object.values(SEARCHES).map((f) => f(SORTED, 64)),
    ...Object.values(ADVANCED_SEARCHES).map((f) => f(SORTED, 64)),
  ];
  let asked = 0;
  for (const { steps } of traces) {
    let from = 0;
    for (let k = 0; k < 20; k++) {
      const q = nextQuestion(steps, from);
      if (!q) break;
      assert.equal(steps[q.at]?.action, 'compare');
      assert.equal(steps[q.at + 1]?.action, q.answer);
      assert.ok(q.options.includes(q.answer), 'the answer is one of the choices');
      assert.ok(q.options.length >= 2, 'there is a real choice');
      assert.ok(q.at >= from || from > q.at, 'questions move forward, wrapping once at the end');
      from = q.at + 1;
      asked++;
    }
  }
  assert.ok(asked > 100, `many questions across the algorithms (${asked})`);
});

test('a question wraps round to the start when no comparison is left ahead', () => {
  const { steps } = SORTS.bubble(DATA);
  const last = steps.length - 1;
  const q = nextQuestion(steps, last);
  assert.ok(q);
  assert.ok(q.at < last);
});

test('a trace with nothing to predict gives no question', () => {
  const { steps } = SORTS.bubble([1]);
  assert.equal(nextQuestion(steps, 0), null);
});

test('the score counts questions asked and answered right', () => {
  let s = { asked: 0, right: 0 };
  s = record(s, true);
  s = record(s, false);
  s = record(s, true);
  assert.deepEqual(s, { asked: 3, right: 2 });
});

test('keyed quizzes ask about real decisions, and the answer is the step that follows', () => {
  const runs: [string, { say?: Say }[]][] = [];
  for (let seed = 1; seed <= 20; seed++) {
    runs.push(['kruskal', kruskal(makeNet(seed, false)).steps]);
    runs.push(['prim', prim(makeNet(seed, false)).steps]);
    {
      const v = randomArray(10, seed).sort((a, b) => a - b);
      runs.push(['pair', pairSum(v, (v[2] ?? 0) + (v[6] ?? 0)).steps]);
      runs.push(['window', bestWindow(randomArray(10, seed), 3).steps]);
      runs.push(['lower', lowerBound(v, v[seed % 10] ?? 0).steps]);
    }
    runs.push(['bellman', bellmanFord(makeNet(seed, true, true)).steps]);
    const values = Array.from({ length: 12 }, (_, i) => ((seed * 37 + i * 53) % 97) + 1);
    runs.push(['avl', runDemo('avl', values, values[3] ?? 1)]);
    const words = ['KITTEN', 'SITTING', 'ABCBDAB', 'BDCABA', 'FLAW', 'LAWN'];
    runs.push(['lcs', lcs(words[seed % 6] ?? 'A', words[(seed + 1) % 6] ?? 'B').steps]);
    runs.push(['edit', editDistance(words[seed % 6] ?? 'A', words[(seed + 3) % 6] ?? 'B').steps]);
    const { items, capacity } = randomItems(seed);
    runs.push(['knapsack', knapsack(items, capacity).steps]);
    runs.push(['activity', activitySelection(makeActivities(seed)).steps]);
    runs.push(['bst', runDemo('bst', values, seed % 2 ? (values[5] ?? 1) : 100)]);
    runs.push(['cycle', findCycle(makeNet(seed, true, false, true)).steps]);
    const { coins, amount } = randomCoins(seed);
    runs.push(['coins', coinChange(coins, amount).steps]);
    runs.push(['lis', longestIncreasing(randomSequence(seed)).steps]);
    runs.push(['kadane', maxSubarray(randomGains(seed)).steps]);
    runs.push(['uf', ufDemo(seed)]);
    runs.push(['recursion', fibCalls(2 + (seed % 6), seed % 2 === 0).steps]);
  }
  const answers = new Map<string, Set<string>>();
  for (const [id, steps] of runs) {
    const spec = KEYED_QUIZZES[id];
    assert.ok(spec, id);
    let from = 0;
    for (let k = 0; k < 40; k++) {
      const q = nextKeyedQuestion(spec, steps, from);
      if (!q) break;
      const next = steps[q.at + 1]?.say;
      assert.ok(next, `${id}: a question is answered by a captioned step`);
      if (spec.on) assert.equal(steps[q.at]?.say?.key, spec.on, `${id}: asked on the right kind of step`);
      const key: string = spec.alias?.[next.key] ?? next.key;
      const real: string | undefined = spec.keys.includes(key) ? key : spec.other;
      assert.equal(q.answer, real, `${id}: the answer is what really happens`);
      assert.ok(q.options.includes(q.answer));
      // The prompt's values name what the question is about: for an edge, the edge the next step looks at.
      if (spec.vars === 'next') assert.deepEqual(q.vars, next.vars);
      else assert.deepEqual(q.vars, steps[q.at]?.say?.vars);
      if (!answers.has(id)) answers.set(id, new Set());
      answers.get(id)?.add(q.answer);
      if (q.at + 1 <= from) break;
      from = q.at + 1;
    }
  }
  assert.deepEqual([...(answers.get('kruskal') ?? [])].sort(), ['tr_kr_keep', 'tr_kr_skip']);
  assert.deepEqual([...(answers.get('bellman') ?? [])].sort(), ['tr_bf_relax', 'tr_bf_same', 'tr_bf_unreached']);
  // The demo inserts keys in rising order, so its rotations all go left; a right rotation is still a fair guess.
  assert.deepEqual([...(answers.get('avl') ?? [])].sort(), ['none', 'tr_avl_rotl']);
  assert.deepEqual([...(answers.get('activity') ?? [])].sort(), ['tr_as_keep', 'tr_as_skip']);
  assert.deepEqual([...(answers.get('lcs') ?? [])].sort(), ['tr_dp_lcs_match', 'tr_dp_lcs_skip']);
  assert.deepEqual([...(answers.get('edit') ?? [])].sort(), ['tr_dp_ed_diff', 'tr_dp_ed_same']);
  assert.deepEqual([...(answers.get('knapsack') ?? [])].sort(), ['tr_dp_ks_best', 'tr_dp_ks_nofit']);
  assert.deepEqual([...(answers.get('cycle') ?? [])].sort(), ['tr_cy_finished', 'tr_cy_found', 'tr_cy_tree']);
  assert.deepEqual([...(answers.get('coins') ?? [])].sort(), ['tr_dp_cc_fill', 'tr_dp_cc_none']);
  assert.deepEqual([...(answers.get('lis') ?? [])].sort(), ['tr_dp_lis_alone', 'tr_dp_lis_fill']);
  assert.deepEqual([...(answers.get('kadane') ?? [])].sort(), ['tr_dp_ka_extend', 'tr_dp_ka_restart']);
  assert.deepEqual([...(answers.get('uf') ?? [])].sort(), ['tr_uf_same', 'tr_uf_union']);
  assert.deepEqual([...(answers.get('prim') ?? [])].sort(), ['prim_on', 'tr_pr_update']);
  assert.deepEqual([...(answers.get('pair') ?? [])].sort(), ['tr_tp_found', 'tr_tp_less', 'tr_tp_more']);
  assert.deepEqual([...(answers.get('window') ?? [])].sort(), ['tr_sw_better', 'tr_sw_worse']);
  assert.deepEqual([...(answers.get('lower') ?? [])].sort(), ['tr_lb_left', 'tr_lb_right']);
  assert.deepEqual([...(answers.get('recursion') ?? [])].sort(), ['tr_rc_base', 'tr_rc_call']);
  assert.deepEqual([...(answers.get('bst') ?? [])].sort(), ['bst_down', 'bst_eq', 'tr_b_left', 'tr_b_miss', 'tr_b_right']);
});

test('every keyed prompt and choice is written in both languages, with all its values filled', () => {
  for (const [id, spec] of Object.entries(KEYED_QUIZZES)) {
    for (const lang of ['en', 'fr'] as const) {
      assert.ok(DICTS[lang][`qp_${id}`], `${lang} qp_${id}`);
      assert.ok(DICTS[lang][`qh_${id}`], `${lang} qh_${id}`);
      for (const k of [...spec.keys, ...(spec.other ? [spec.other] : [])]) assert.ok(DICTS[lang][`qo_${k}`], `${lang} qo_${k}`);
    }
  }
  const steps = bellmanFord(makeNet(3, true, true)).steps;
  const q = nextKeyedQuestion(KEYED_QUIZZES['bellman']!, steps, 0);
  assert.ok(q);
  for (const lang of ['en', 'fr'] as const) {
    assert.doesNotMatch(format(DICTS[lang]['qp_bellman'] ?? '', q.vars), /\{\w+\}/);
    assert.doesNotMatch(format(DICTS[lang]['qh_bellman'] ?? '', q.vars), /\{\w+\}/);
    assert.ok(DICTS[lang]['qh_sort'] && DICTS[lang]['qh_search']);
    for (const o of q.options) assert.doesNotMatch(format(DICTS[lang][`qo_${o}`] ?? '', q.vars), /\{\w+\}/);
  }
});
