// AVL tree: a binary search tree that rebalances itself. After each insert, every node on the way back up updates
// its height and checks its balance (left height minus right height); at 2 or -2 one or two rotations restore it.
// Every comparison, height check and rotation is recorded with a full copy of the tree.

import type { BstNode } from './bst';
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export interface AvlNode {
  value: number;
  left: AvlNode | null;
  right: AvlNode | null;
  height: number;
}

export type AvlAction = 'start' | 'compare' | 'insert' | 'found' | 'miss' | 'check' | 'rotate' | 'done';

export interface AvlStep {
  action: AvlAction;
  /** A copy of the tree, in the shape the tree drawing takes. */
  root: BstNode | null;
  /** The value of the node this step is about, or null. */
  node: number | null;
  message: string;
  say: Say;
  /** Which line of the code listing did this step, when the caption alone is not enough. */
  tag?: string;
}

const height = (n: AvlNode | null): number => (n ? n.height : 0);
const balanceOf = (n: AvlNode): number => height(n.left) - height(n.right);
const update = (n: AvlNode): void => {
  n.height = 1 + Math.max(height(n.left), height(n.right));
};

function copy(n: AvlNode | null): BstNode | null {
  return n ? { value: n.value, left: copy(n.left), right: copy(n.right) } : null;
}

export class AvlTree {
  private root: AvlNode | null = null;
  readonly steps: AvlStep[] = [];
  rotations = 0;

  constructor() {
    this.record('start', null, 'tr_avl_start');
  }

  private record(action: AvlAction, node: number | null, key: TraceKey, vars: Vars = {}, tag?: string): void {
    this.steps.push({ action, root: copy(this.root), node, ...caption(key, vars), ...(tag ? { tag } : {}) });
  }

  /** Inserts v; returns false when it is already there. */
  insert(v: number): boolean {
    if (!this.root) {
      this.root = { value: v, left: null, right: null, height: 1 };
      this.record('insert', v, 'tr_avl_root', { v });
      return true;
    }
    let added = false;
    // The recursion goes down to an empty place, then rebalances each node on the way back up.
    const place = (n: AvlNode | null, parent: AvlNode | null): AvlNode => {
      if (!n) {
        added = true;
        const leaf = { value: v, left: null, right: null, height: 1 };
        return leaf;
      }
      this.record('compare', n.value, 'tr_avl_compare', { v, x: n.value });
      if (v === n.value) {
        this.record('found', n.value, 'tr_avl_dup', { v });
        return n;
      }
      if (v < n.value) {
        const wasEmpty = n.left === null;
        n.left = place(n.left, n);
        if (wasEmpty && added) this.record('insert', v, 'tr_avl_left', { v, x: n.value });
      } else {
        const wasEmpty = n.right === null;
        n.right = place(n.right, n);
        if (wasEmpty && added) this.record('insert', v, 'tr_avl_right', { v, x: n.value });
      }
      if (!added) return n;
      return this.rebalance(n, parent);
    };
    this.root = place(this.root, null);
    return added;
  }

  /** Updates the height of n, checks its balance and rotates when it is off by 2. Returns the subtree's new root. */
  private rebalance(n: AvlNode, parent: AvlNode | null): AvlNode {
    update(n);
    const b = balanceOf(n);
    this.record('check', n.value, 'tr_avl_check', { x: n.value, l: height(n.left), r: height(n.right), b });
    // The subtree is rotated in place, so the drawing must see the new subtree hang from the same parent.
    const attach = (sub: AvlNode): AvlNode => {
      if (!parent) this.root = sub;
      else if (parent.left === n) parent.left = sub;
      else parent.right = sub;
      n = sub;
      return sub;
    };
    if (b > 1 && n.left) {
      if (balanceOf(n.left) < 0) {
        const child = n.left;
        n.left = this.rotateLeft(child);
        this.record('rotate', child.value, 'tr_avl_rotl', { x: child.value, y: n.left.value }, 'leftRight');
      }
      const top = attach(this.rotateRight(n));
      this.record('rotate', top.value, 'tr_avl_rotr', { x: top.right?.value ?? '', y: top.value });
      return top;
    }
    if (b < -1 && n.right) {
      if (balanceOf(n.right) > 0) {
        const child = n.right;
        n.right = this.rotateRight(child);
        this.record('rotate', child.value, 'tr_avl_rotr', { x: child.value, y: n.right.value }, 'rightLeft');
      }
      const top = attach(this.rotateLeft(n));
      this.record('rotate', top.value, 'tr_avl_rotl', { x: top.left?.value ?? '', y: top.value });
      return top;
    }
    return n;
  }

  /** The left child y rises and x becomes its right child; y's old right subtree moves under x. */
  private rotateRight(x: AvlNode): AvlNode {
    const y = x.left as AvlNode;
    x.left = y.right;
    y.right = x;
    update(x);
    update(y);
    this.rotations++;
    return y;
  }

  private rotateLeft(x: AvlNode): AvlNode {
    const y = x.right as AvlNode;
    x.right = y.left;
    y.left = x;
    update(x);
    update(y);
    this.rotations++;
    return y;
  }

  has(v: number): boolean {
    let cur = this.root;
    while (cur) {
      this.record('compare', cur.value, 'tr_avl_compare', { v, x: cur.value }, 'hasCompare');
      if (v === cur.value) {
        this.record('found', cur.value, 'tr_avl_found', { v });
        return true;
      }
      cur = v < cur.value ? cur.left : cur.right;
    }
    this.record('miss', null, 'tr_avl_miss', { v });
    return false;
  }

  /** Values in order. */
  values(): number[] {
    const out: number[] = [];
    const walk = (n: AvlNode | null): void => {
      if (!n) return;
      walk(n.left);
      out.push(n.value);
      walk(n.right);
    };
    walk(this.root);
    return out;
  }

  get height(): number {
    return height(this.root);
  }

  /** The tree itself, for tests. */
  get tree(): AvlNode | null {
    return this.root;
  }

  trace(): AvlStep[] {
    this.record('done', null, 'tr_avl_done', { n: this.values().length, h: this.height, k: this.rotations });
    return this.steps;
  }
}
