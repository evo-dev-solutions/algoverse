import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AvlTree, type AvlNode } from '../../src/avl';
import { mulberry32 } from '../../src/rng';

/** Checks order, stored heights and balance at every node; returns the real height. */
function check(n: AvlNode | null, lo = -Infinity, hi = Infinity): number {
  if (!n) return 0;
  assert.ok(n.value > lo && n.value < hi, `${n.value} is out of order`);
  const l = check(n.left, lo, n.value);
  const r = check(n.right, n.value, hi);
  assert.equal(n.height, 1 + Math.max(l, r), `stored height of ${n.value}`);
  assert.ok(Math.abs(l - r) <= 1, `${n.value} is out of balance (${l} vs ${r})`);
  return n.height;
}

test('random inserts keep the tree ordered, balanced and with correct heights', () => {
  const rnd = mulberry32(7);
  for (let run = 0; run < 60; run++) {
    const tree = new AvlTree();
    const model = new Set<number>();
    for (let k = 0; k < 40; k++) {
      const v = Math.floor(rnd() * 60);
      assert.equal(tree.insert(v), !model.has(v), `insert ${v} reports whether it was new`);
      model.add(v);
      check(tree.tree);
    }
    assert.deepEqual(
      tree.values(),
      [...model].sort((a, b) => a - b),
    );
    for (let v = -1; v <= 61; v++) assert.equal(tree.has(v), model.has(v));
  }
});

test('sorted keys, the worst case of a plain search tree, stay at logarithmic height', () => {
  const tree = new AvlTree();
  for (let v = 1; v <= 127; v++) tree.insert(v);
  assert.equal(tree.height, 7, '127 sorted keys fill a perfect tree of height 7');
  assert.ok(tree.rotations > 0);
});

test('the four rotation cases each restore balance', () => {
  const cases: [string, number[], number][] = [
    ['left-left: one right rotation', [3, 2, 1], 2],
    ['right-right: one left rotation', [1, 2, 3], 2],
    ['left-right: left then right', [3, 1, 2], 2],
    ['right-left: right then left', [1, 3, 2], 2],
  ];
  for (const [name, keys, root] of cases) {
    const tree = new AvlTree();
    for (const k of keys) tree.insert(k);
    assert.equal(tree.tree?.value, root, name);
    assert.equal(tree.height, 2, name);
    const rotations = tree.trace().filter((st) => st.action === 'rotate').length;
    assert.equal(rotations, name.includes('then') ? 2 : 1, name);
  }
});

test('every recorded step holds a valid snapshot and a caption', () => {
  const tree = new AvlTree();
  for (const v of [50, 20, 70, 10, 30, 25, 27, 26]) tree.insert(v);
  tree.has(26);
  tree.has(99);
  const steps = tree.trace();
  assert.equal(steps[0]?.action, 'start');
  assert.equal(steps.at(-1)?.action, 'done');
  for (const st of steps) assert.ok(st.message.length > 0);
  // A rotation step already shows the rotated tree: its node is the one that rose, with the old top under it.
  for (const st of steps.filter((x) => x.action === 'rotate')) {
    const find = (n: typeof st.root, v: number | null): typeof st.root =>
      !n || n.value === v ? n : find(v !== null && v < n.value ? n.left : n.right, v);
    assert.ok(find(st.root, st.node), `the risen node ${st.node} is in the tree`);
  }
});

test('no snapshot loses a key or breaks the order, even in the middle of a double rotation', () => {
  const rnd = mulberry32(11);
  for (let run = 0; run < 40; run++) {
    const tree = new AvlTree();
    for (let k = 0; k < 30; k++) tree.insert(Math.floor(rnd() * 50));
    let before = 0;
    for (const st of tree.trace()) {
      const out: number[] = [];
      const walk = (n: typeof st.root): void => {
        if (!n) return;
        walk(n.left);
        out.push(n.value);
        walk(n.right);
      };
      walk(st.root);
      assert.deepEqual(
        out,
        [...out].sort((a, b) => a - b),
        `ordered at "${st.message}"`,
      );
      assert.ok(out.length >= before, `no key lost at "${st.message}"`);
      before = out.length;
    }
  }
});
