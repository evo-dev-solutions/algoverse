import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAY, activitySelection, huffman, makeActivities, type Activity } from '../../src/greedy';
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
      if (s.action === 'look') assert.notEqual(s.say.vars['t'], '–', 'the room is free from the start of the day');
      if (s.action === 'skip') assert.ok((s.free ?? -1) > Number(s.say.vars['s']), 'a skipped activity starts too early');
      assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message);
      assert.doesNotMatch(format(TRACE_STRINGS.fr[s.say.key], s.say.vars), /\{\w+\}/);
    });
  }
});

/** The fewest bits any prefix code can use, by Huffman's two-queue method: a different program from the one tested. */
function twoQueueCost(text: string): number {
  const counts = [...new Map([...text].map((c) => [c, [...text].filter((x) => x === c).length])).values()];
  if (counts.length < 2) return text.length;
  const leaves = counts.sort((a, b) => a - b);
  const merged: number[] = [];
  let cost = 0;
  const take = (): number => {
    if (merged.length === 0 || (leaves.length > 0 && (leaves[0] ?? 0) <= (merged[0] ?? 0))) return leaves.shift() ?? 0;
    return merged.shift() ?? 0;
  };
  while (leaves.length + merged.length > 1) {
    const s = take() + take();
    cost += s;
    merged.push(s);
  }
  return cost;
}

test('Huffman codes are prefix-free, fill a full tree, and use the fewest bits possible', () => {
  const letters = 'ABCDEFGH';
  for (let seed = 1; seed <= 150; seed++) {
    const text = Array.from({ length: 3 + (seed % 22) }, (_, i) => letters[(seed * 13 + i * i * 5 + i) % (1 + (seed % 8))]).join(
      '',
    );
    const trace = huffman(text);
    const codes = trace.steps.at(-1)?.codes;
    assert.ok(codes, text);
    const list = Object.values(codes);
    assert.deepEqual(Object.keys(codes).sort(), [...new Set(text)].sort(), `${text}: one code per letter`);
    for (const a of list) for (const b of list) if (a !== b) assert.ok(!b.startsWith(a), `${text}: ${a} starts ${b}`);
    if (list.length > 1) {
      assert.equal(
        list.reduce((s, code) => s + 2 ** -code.length, 0),
        1,
        `${text}: the tree is full`,
      );
    }
    const bits = [...text].reduce((s, c) => s + (codes[c]?.length ?? 0), 0);
    assert.equal(bits, twoQueueCost(text), `${text}: fewest bits`);
    const done = trace.steps.at(-1);
    assert.equal(done?.say.vars['bits'], bits);
    assert.ok(bits <= Number(done?.say.vars['fixed']), `${text}: never worse than equal-length codes`);
  }
});

test('each Huffman pick names the two lightest trees, and the merge that follows joins exactly them', () => {
  const { steps } = huffman('ABRACADABRA');
  for (const [k, s] of steps.entries()) {
    if (s.action !== 'pick') continue;
    const weights = s.forest.map((n) => n.w).sort((a, b) => a - b);
    assert.equal(Number(s.say.vars['x']) + Number(s.say.vars['y']), (weights[0] ?? 0) + (weights[1] ?? 0));
    const next = steps[k + 1];
    assert.equal(next?.action, 'merge');
    assert.equal(next?.forest.length, s.forest.length - 1);
  }
  for (const s of steps) {
    assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message);
    assert.doesNotMatch(format(TRACE_STRINGS.fr[s.say.key], s.say.vars), /\{\w+\}/);
  }
});
