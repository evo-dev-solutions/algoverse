import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FenwickTree, fenwickDemo, low } from '../../src/fenwick';
import { mulberry32 } from '../../src/rng';

test('prefix and range sums match plain sums while values change, touching at most log2 n + 1 cells', () => {
  const rnd = mulberry32(5);
  for (let run = 0; run < 40; run++) {
    const n = 1 + Math.floor(rnd() * 31);
    const f = new FenwickTree(n);
    const plain = new Array<number>(n + 1).fill(0);
    const limit = Math.floor(Math.log2(n)) + 1;
    for (let k = 0; k < 40; k++) {
      const i = 1 + Math.floor(rnd() * n);
      const before = f.steps.length;
      if (rnd() < 0.5) {
        const d = Math.floor(rnd() * 19) - 9;
        f.add(i, d);
        plain[i] = (plain[i] ?? 0) + d;
        assert.ok(f.steps.length - before <= limit, `add touched too many cells, n = ${n}`);
      } else {
        const j = i + Math.floor(rnd() * (n - i + 1));
        const want = plain.slice(i, j + 1).reduce((s, v) => s + v, 0);
        assert.equal(f.rangeSum(i, j), want, `sum ${i}..${j}`);
        assert.equal(
          f.prefix(i),
          plain.slice(1, i + 1).reduce((s, v) => s + v, 0),
        );
      }
    }
  }
});

test('each tree cell holds the sum of the block it covers', () => {
  const steps = fenwickDemo(3);
  const last = steps.at(-1);
  const values = last?.values ?? [];
  const tree = last?.tree ?? [];
  for (let j = 1; j < tree.length; j++) {
    const block = values.slice(j - low(j) + 1, j + 1).reduce((s, v) => s + v, 0);
    assert.equal(tree[j], block, `cell ${j}`);
  }
  assert.equal(low(12), 4);
  assert.equal(low(7), 1);
});
