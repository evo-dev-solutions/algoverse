import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BinarySearchTree } from '../../src/bst';
import { mulberry32 } from '../../src/rng';

test('random insert, has and delete agree with a sorted model and keep the BST property', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const rnd = mulberry32(seed);
    const tree = new BinarySearchTree();
    const model = new Set<number>();
    for (let op = 0; op < 150; op++) {
      const key = Math.floor(rnd() * 60);
      const r = rnd();
      if (r < 0.5) {
        assert.equal(tree.insert(key), !model.has(key), `insert seed=${seed} op=${op}`);
        model.add(key);
      } else if (r < 0.75) {
        assert.equal(tree.has(key), model.has(key), `has seed=${seed} op=${op}`);
      } else {
        assert.equal(tree.delete(key), model.has(key), `delete seed=${seed} op=${op}`);
        model.delete(key);
      }
      assert.ok(tree.isValid(), `BST property seed=${seed} op=${op}`);
      assert.equal(tree.size, model.size);
    }
    assert.deepEqual(
      tree.inorder(),
      [...model].sort((a, b) => a - b),
      `seed=${seed}`,
    );
  }
});

test('in-order traversal of any tree is sorted', () => {
  const tree = new BinarySearchTree([50, 30, 70, 20, 40, 60, 80]);
  assert.deepEqual(tree.inorder(), [20, 30, 40, 50, 60, 70, 80]);
});

test('deleting a node with two children keeps the in-order successor in its place', () => {
  const tree = new BinarySearchTree([50, 30, 70, 60, 80]);
  assert.equal(tree.delete(50), true);
  assert.deepEqual(tree.inorder(), [30, 60, 70, 80]);
  assert.equal(tree.isValid(), true);
});

test('sorted input gives a degenerate tree of height n', () => {
  const tree = new BinarySearchTree([1, 2, 3, 4, 5]);
  assert.equal(tree.height(), 5);
  const balanced = new BinarySearchTree([4, 2, 6, 1, 3, 5, 7]);
  assert.equal(balanced.height(), 3);
});

test('duplicates are rejected and missing keys are reported', () => {
  const tree = new BinarySearchTree([5]);
  assert.equal(tree.insert(5), false);
  assert.equal(tree.has(9), false);
  assert.equal(tree.delete(9), false);
  assert.equal(tree.size, 1);
});

test('every step records a copy of the tree, not a live reference', () => {
  const tree = new BinarySearchTree();
  tree.insert(10);
  tree.insert(5);
  const inserts = tree.steps.filter((s) => s.action === 'insert');
  assert.equal(inserts[0]?.root?.value, 10);
  assert.equal(inserts[0]?.root?.left, null, 'the earlier snapshot has no left child yet');
  assert.equal(inserts[1]?.root?.left?.value, 5, 'the later snapshot shows the new left child');
});
