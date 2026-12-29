import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KEEP,
  STREAK,
  mastered,
  needsReview,
  parseHistory,
  recordAnswer,
  streak,
  toReview,
  type History,
} from '../../src/review';

const play = (answers: boolean[], id = 'bubble', start: History = {}): History =>
  answers.reduce((h, a) => recordAnswer(h, id, a), start);

test('a wrong answer puts a topic up for review, and three right in a row clear it', () => {
  assert.equal(needsReview(play([true, true])['bubble']), false, 'never wrong: nothing to review');
  let h = play([true, false]);
  assert.equal(needsReview(h['bubble']), true);
  h = play([true, true], 'bubble', h);
  assert.equal(needsReview(h['bubble']), true, 'two right are not enough');
  h = play([true], 'bubble', h);
  assert.equal(streak(h['bubble']), STREAK);
  assert.equal(needsReview(h['bubble']), false);
  assert.equal(mastered(h['bubble']), true);
  h = play([false], 'bubble', h);
  assert.equal(mastered(h['bubble']), false, 'a new mistake undoes it');
  assert.equal(needsReview(h['bubble']), true);
});

test('the history keeps every count but only the last answers', () => {
  const h = play([false, false, true, false, true, true, true, false])['bubble'];
  assert.equal(h?.asked, 8);
  assert.equal(h?.right, 4);
  assert.equal(h?.recent.length, KEEP);
  assert.deepEqual(h?.recent, [false, true, true, true, false]);
});

test('the review list puts the topics with most recent mistakes first, then keeps the given order', () => {
  let h = play([false, true], 'quick');
  h = play([false, false], 'heap', h);
  h = play([true, true, true], 'merge', h);
  h = play([false], 'bubble', h);
  assert.deepEqual(toReview(h, ['bubble', 'merge', 'quick', 'heap']), ['heap', 'bubble', 'quick']);
  assert.deepEqual(toReview({}, ['bubble']), []);
});

test('a stored history survives a round trip, and malformed parts are dropped', () => {
  const h = play([true, false], 'kadane', play([true], 'pair'));
  assert.deepEqual(parseHistory(JSON.stringify(h)), h);
  assert.deepEqual(parseHistory(null), {});
  assert.deepEqual(parseHistory('not json'), {});
  assert.deepEqual(parseHistory('[1, 2]'), {});
  assert.deepEqual(
    parseHistory(
      JSON.stringify({
        ok: { asked: 2, right: 1, recent: [true, false] },
        noRecent: { asked: 1, right: 1 },
        badRecent: { asked: 1, right: 1, recent: ['yes'] },
        fraction: { asked: 1.5, right: 1, recent: [] },
        long: { asked: 9, right: 9, recent: [true, true, true, true, true, true, true] },
      }),
    ),
    {
      ok: { asked: 2, right: 1, recent: [true, false] },
      long: { asked: 9, right: 9, recent: [true, true, true, true, true] },
    },
  );
});
