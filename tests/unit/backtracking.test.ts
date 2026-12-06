import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_QUEENS, MIN_QUEENS, isSafeLayout, queens } from '../../src/backtracking';
import { TRACE_STRINGS, format } from '../../src/trace-text';

/** The first safe layout in column order, by trying every permutation: what backtracking must find. */
function firstByBruteForce(n: number): number[] | null {
  const cols = Array.from({ length: n }, (_, i) => i);
  let found: number[] | null = null;
  const permute = (k: number, used: boolean[], acc: number[]): void => {
    if (found) return;
    if (k === n) {
      if (isSafeLayout(acc)) found = [...acc];
      return;
    }
    for (const c of cols) {
      if (used[c]) continue;
      used[c] = true;
      acc.push(c);
      permute(k + 1, used, acc);
      acc.pop();
      used[c] = false;
    }
  };
  permute(0, [], []);
  return found;
}

const attacks = ([r1, c1]: readonly [number, number], [r2, c2]: readonly [number, number]): boolean =>
  c1 === c2 || Math.abs(c1 - c2) === Math.abs(r1 - r2);

test('backtracking finds the first safe layout in column order, or none for 2 and 3 queens', () => {
  for (let n = 1; n <= MAX_QUEENS; n++) {
    const trace = queens(n);
    const expected = firstByBruteForce(n);
    assert.deepEqual(trace.solution, expected, `${n} queens`);
    if (trace.solution) assert.ok(isSafeLayout(trace.solution));
    assert.equal(trace.steps.at(-1)?.action, expected ? 'solved' : 'none');
  }
  assert.deepEqual(queens(4).solution, [1, 3, 0, 2], 'the classic 4-queens answer');
});

test('every step keeps the placed queens safe, and every conflict names a queen that really attacks', () => {
  for (let n = MIN_QUEENS; n <= MAX_QUEENS; n++) {
    const { steps } = queens(n);
    let tries = 0;
    for (const s of steps) {
      const placed = s.queens.flatMap((c, r) => (c >= 0 ? [[r, c] as [number, number]] : []));
      assert.ok(placedSafe(placed), `${n}: the queens on the board never attack each other`);
      if (s.action === 'try') tries++;
      assert.equal(s.tries, tries, `${n}: the try counter matches the try steps`);
      if (s.action === 'conflict') {
        assert.ok(s.cell && s.attacker);
        assert.ok(attacks(s.cell, s.attacker), `${n}: the named queen attacks the square`);
        assert.equal(s.queens[s.attacker[0]], s.attacker[1], `${n}: the attacker is on the board`);
      }
      if (s.action === 'place' && s.cell) assert.equal(s.queens[s.cell[0]], s.cell[1]);
      assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message);
      assert.doesNotMatch(format(TRACE_STRINGS.fr[s.say.key], s.say.vars), /\{\w+\}/);
    }
    assert.ok(steps.length < 2500, `${n} queens stays a watchable length (${steps.length} steps)`);
  }
});

/** Placed queens, each in its own row, attack nobody. */
function placedSafe(placed: [number, number][]): boolean {
  for (let a = 0; a < placed.length; a++) {
    for (let b = a + 1; b < placed.length; b++) {
      const pa = placed[a];
      const pb = placed[b];
      if (pa && pb && attacks(pa, pb)) return false;
    }
  }
  return true;
}

test('a step back removes the queen it names and counts it', () => {
  const { steps } = queens(6);
  const backs = steps.filter((s) => s.action === 'back');
  assert.ok(backs.length > 0, 'six queens needs to back up');
  for (const s of backs) {
    assert.ok(s.cell);
    assert.equal(s.queens[s.cell[0]], -1, 'the queen is taken back');
  }
  assert.equal(steps.at(-1)?.backs, backs.length);
});
