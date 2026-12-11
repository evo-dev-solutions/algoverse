import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fibCalls } from '../../src/recursion';

const FIB = [0, 1, 1, 2, 3, 5, 8, 13, 21];

test('plain recursion makes 2·fib(n+1) − 1 calls; memoised, 2n − 1 at most', () => {
  for (let n = 0; n <= 7; n++) {
    const plain = fibCalls(n, false);
    assert.equal(plain.value, FIB[n]);
    assert.equal(plain.calls, 2 * (FIB[n + 1] ?? 0) - 1, `plain calls, n = ${n}`);
    const memo = fibCalls(n, true);
    assert.equal(memo.value, FIB[n]);
    assert.equal(memo.calls, Math.max(1, 2 * n - 1), `memoised calls, n = ${n}`);
    assert.equal(
      memo.steps.some((s) => s.action === 'memo'),
      n >= 4,
      'base cases are not stored, so reuse starts at fib(4)',
    );
  }
});

test('the stack never holds more than n calls, and every call ends with its value', () => {
  for (let n = 1; n <= 7; n++) {
    for (const memo of [false, true]) {
      const trace = fibCalls(n, memo);
      const deepest = Math.max(...trace.steps.map((s) => s.stack.length));
      assert.equal(deepest, n, `n = ${n}, memo ${memo}`);
      const last = trace.steps.at(-1);
      assert.ok(
        last?.calls.every((c) => c.value === FIB[c.n]),
        'each call returned fib of its argument',
      );
      assert.equal(last?.stack.length, 0);
    }
  }
});
