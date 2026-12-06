import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KMP_PAIRS, kmp, naiveComparisons, naiveMatches } from '../../src/text-search';
import { TRACE_STRINGS, format } from '../../src/trace-text';
import { mulberry32 } from '../../src/rng';

/** The prefix table by its definition: the longest proper prefix of pattern[0..i] that is also its suffix. */
function bruteLps(p: string): number[] {
  return [...p].map((_, i) => {
    const part = p.slice(0, i + 1);
    for (let k = i; k > 0; k--) if (part.slice(0, k) === part.slice(i + 1 - k)) return k;
    return 0;
  });
}

function word(rnd: () => number, min: number, max: number, alphabet = 'AB'): string {
  const n = min + Math.floor(rnd() * (max - min + 1));
  return Array.from({ length: n }, () => alphabet[Math.floor(rnd() * alphabet.length)]).join('');
}

test('KMP finds exactly the matches of the plain search, overlapping ones included', () => {
  const rnd = mulberry32(17);
  const cases: [string, string][] = KMP_PAIRS.map(([t, p]) => [t, p]);
  for (let k = 0; k < 300; k++) cases.push([word(rnd, 0, 18), word(rnd, 1, 5)]);
  for (const [text, pattern] of cases) {
    assert.deepEqual(kmp(text, pattern).matches, naiveMatches(text, pattern), `${pattern} in ${text}`);
  }
  assert.deepEqual(kmp('AAAA', 'AA').matches, [0, 1, 2], 'overlapping matches');
});

test('the prefix table matches its definition', () => {
  const rnd = mulberry32(3);
  const patterns = ['ABABCABAB', 'AABAACAABAA', 'AAAA', 'ABCD', 'A'];
  for (let k = 0; k < 200; k++) patterns.push(word(rnd, 1, 10, 'ABC'));
  for (const p of patterns) {
    const last = kmp('', p).steps.at(-1);
    assert.deepEqual(last?.lps, bruteLps(p), p);
  }
});

test('the text position never moves back, and the comparisons stay within the linear bound', () => {
  const rnd = mulberry32(9);
  for (let k = 0; k < 200; k++) {
    const text = word(rnd, 0, 24);
    const pattern = word(rnd, 1, 6);
    const trace = kmp(text, pattern);
    let at = 0;
    for (const s of trace.steps.filter((x) => x.phase === 'search' && x.action !== 'done')) {
      assert.ok(s.i >= at, 'the text index only grows');
      at = s.i;
      if (s.action !== 'start') assert.equal(s.shift, s.i - s.j, 'the pattern sits under the text where it is compared');
    }
    assert.ok(trace.comparisons <= 2 * text.length + 2 * pattern.length, `${pattern} in ${text}: ${trace.comparisons}`);
    assert.equal(trace.naive, naiveComparisons(text, pattern));
  }
});

test('KMP needs fewer comparisons than the plain search on a pattern that repeats itself', () => {
  const text = 'A'.repeat(40) + 'B';
  const trace = kmp(text, 'AAAAB');
  assert.deepEqual(trace.matches, [36]);
  assert.ok(trace.comparisons < trace.naive, `${trace.comparisons} < ${trace.naive}`);
});

test('every step is captioned in both languages, and an empty pattern is handled', () => {
  for (const [text, pattern] of [...KMP_PAIRS, ['ABC', ''] as const]) {
    const trace = kmp(text, pattern);
    for (const s of trace.steps) {
      assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message);
      assert.doesNotMatch(format(TRACE_STRINGS.fr[s.say.key], s.say.vars), /\{\w+\}/);
    }
    assert.equal(trace.steps.at(-1)?.action, 'done');
  }
  assert.deepEqual(kmp('ABC', '').matches, []);
});
