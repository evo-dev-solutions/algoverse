import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UnionFind, ufDemo } from '../../src/union-find';
import { mulberry32 } from '../../src/rng';

/** Sets the slow way: a label per node, relabelled on every union. */
function naive(n: number): { union: (a: number, b: number) => boolean; same: (a: number, b: number) => boolean } {
  const label = Array.from({ length: n }, (_, i) => i);
  return {
    union(a, b) {
      const [x, y] = [label[a], label[b]];
      if (x === y) return false;
      for (let i = 0; i < n; i++) if (label[i] === y) label[i] = x ?? 0;
      return true;
    },
    same: (a, b) => label[a] === label[b],
  };
}

const depth = (parent: readonly number[], v: number): number => (parent[v] === v ? 0 : 1 + depth(parent, parent[v] ?? v));

test('union-find agrees with relabelling, and union by size keeps every tree under log2 n levels', () => {
  const rnd = mulberry32(99);
  for (let run = 0; run < 50; run++) {
    const n = 2 + Math.floor(rnd() * 30);
    const uf = new UnionFind(n);
    const ref = naive(n);
    for (let k = 0; k < 60; k++) {
      const a = Math.floor(rnd() * n);
      const b = Math.floor(rnd() * n);
      if (rnd() < 0.6) assert.equal(uf.union(a, b), ref.union(a, b));
      else assert.equal(uf.connected(a, b), ref.same(a, b));
    }
    const steps = uf.trace();
    const parent = steps.at(-1)?.parent ?? [];
    for (let v = 0; v < n; v++) assert.ok(depth(parent, v) <= Math.log2(n), `depth of ${v} with n = ${n}`);
    const sizes = steps.at(-1)?.size ?? [];
    const roots = parent.flatMap((p, i) => (p === i ? [i] : []));
    assert.equal(
      roots.reduce((s, r) => s + (sizes[r] ?? 0), 0),
      n,
      'root sizes add up to n',
    );
  }
});

test('the demo builds a node three links deep, and the find on it compresses the path', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const steps = ufDemo(seed);
    const deep = steps.find((s) => s.action === 'find' && s.path.length === 4);
    assert.ok(deep, `seed ${seed}`);
    const after = steps[steps.indexOf(deep) + 1];
    assert.equal(after?.action, 'compress');
    assert.equal(after?.say.vars['k'], 2);
    assert.equal(steps.at(-1)?.say.key, 'tr_uf_done');
    assert.equal(steps.at(-1)?.say.vars['k'], 1, 'all eight end in one set');
  }
});
