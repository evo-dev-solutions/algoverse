import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAY, activitySelection, makeActivities, type Activity } from '../../src/greedy';
import { TRACE_STRINGS, format } from '../../src/trace-text';

const overlaps = (a: Activity, b: Activity): boolean => a.start < b.end && b.start < a.end;

/** The largest set of pairwise non-overlapping activities, by trying every subset. */
function bruteBest(acts: readonly Activity[]): number {
  let best = 0;
  for (let mask = 0; mask < 1 << acts.length; mask++) {
    const pick = acts.filter((_, i) => mask & (1 << i));
    if (pick.every((a, i) => pick.every((b, j) => i === j || !overlaps(a, b)))) best = Math.max(best, pick.length);
  }
  return best;
}

test('generated activities are reproducible and fit in the day', () => {
  assert.deepEqual(makeActivities(5), makeActivities(5));
  for (let seed = 1; seed <= 50; seed++) {
    for (const a of makeActivities(seed)) {
      assert.ok(a.start >= 0 && a.end <= DAY && a.end - a.start >= 2);
    }
  }
});

test('earliest finish first keeps as many activities as any choice can, none overlapping', () => {
  let ties = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const acts = makeActivities(seed);
    const last = activitySelection(acts).steps.at(-1);
    assert.ok(last);
    const kept = last.kept.map((i) => acts[i]).filter((a): a is Activity => a !== undefined);
    for (const [i, a] of kept.entries()) for (const b of kept.slice(i + 1)) assert.ok(!overlaps(a, b), `seed ${seed}`);
    assert.equal(kept.length, bruteBest(acts), `seed ${seed}: as many as the best subset`);
    if (kept.some((a, i) => kept[i + 1]?.start === a.end)) ties++;
  }
  assert.ok(ties > 0, 'some runs keep an activity that starts the moment the previous one ends');
});

test('each look is followed by its keep or skip, and the drawing agrees with the captions', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const acts = makeActivities(seed);
    const { steps } = activitySelection(acts);
    assert.equal(steps[0]?.action, 'start');
    assert.equal(steps[1]?.action, 'sort');
    const ends = steps[1]?.rows.map((i) => acts[i]?.end ?? 0) ?? [];
    assert.deepEqual(
      ends,
      [...ends].sort((a, b) => a - b),
      'rows are in end order after the sort',
    );
    steps.forEach((s, k) => {
      if (s.action === 'look') assert.match(steps[k + 1]?.action ?? '', /^(keep|skip)$/);
      if (s.action === 'skip') assert.ok((s.free ?? -1) > Number(s.say.vars['s']), 'a skipped activity starts too early');
      assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message);
      assert.doesNotMatch(format(TRACE_STRINGS.fr[s.say.key], s.say.vars), /\{\w+\}/);
    });
  }
});
