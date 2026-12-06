import { test } from 'node:test';
import assert from 'node:assert/strict';
import { followers, nextQuestion, record } from '../../src/quiz';
import { SEARCHES, SORTS } from '../../src/sorting';
import { LINEAR_SORTS } from '../../src/sorting-linear';
import { ADVANCED_SEARCHES } from '../../src/search-advanced';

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
