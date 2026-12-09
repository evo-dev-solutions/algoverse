import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGES, check } from '../../src/challenges';
import { TOPICS } from '../../src/catalog';
import { DICTS } from '../../src/strings';

/** Runs code the way the sandbox's worker does: define, look the function up by name, call it on a copy of each case. */
function run(code: string, fn: string, cases: unknown[][]): { ok: boolean; value?: unknown; error?: string }[] {
  const f = new Function(`${code}\n;return typeof ${fn} === 'function' ? ${fn} : undefined;`)() as (...a: unknown[]) => unknown;
  return cases.map((args) => {
    try {
      const value = f(...structuredClone(args));
      return { ok: true, value: JSON.parse(JSON.stringify(value === undefined ? null : value)) };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });
}

test('every reference solution passes every case, whatever the seed', () => {
  for (const c of CHALLENGES) {
    for (let seed = 1; seed <= 25; seed++) {
      const cases = c.cases(seed);
      const results = check(c, cases, run(c.solution, c.fn, cases));
      for (const r of results) assert.ok(r.pass, `${c.id} seed ${seed}: ${JSON.stringify(r)}`);
    }
  }
});

test('the starters do not pass on their own, and a broken solution is caught', () => {
  for (const c of CHALLENGES) {
    const cases = c.cases(1);
    const results = check(c, cases, run(c.starter, c.fn, cases));
    assert.ok(
      results.some((r) => !r.pass),
      `${c.id}: the starter already passes`,
    );
  }
  // Off by one in the binary search bounds: some case must fail.
  const binary = CHALLENGES.find((c) => c.id === 'binary');
  assert.ok(binary);
  const broken = binary.solution.replace('let hi = a.length - 1;', 'let hi = a.length - 2;');
  const cases = binary.cases(1);
  assert.ok(check(binary, cases, run(broken, binary.fn, cases)).some((r) => !r.pass));
});

test('a throwing case is reported as an error, not as a pass', () => {
  const c = CHALLENGES[0];
  assert.ok(c);
  const cases = c.cases(1);
  const results = check(c, cases, run(`function ${c.fn}() { throw new Error('boom'); }`, c.fn, cases));
  assert.ok(results.every((r) => !r.pass && r.error?.includes('boom')));
});

test('each challenge belongs to a topic and has its prompt in both languages', () => {
  for (const c of CHALLENGES) {
    assert.ok(
      TOPICS.some((tp) => tp.id === c.id),
      c.id,
    );
    for (const lang of ['en', 'fr'] as const) assert.ok(DICTS[lang][`ch_${c.id}`], `${lang} ch_${c.id}`);
  }
});
