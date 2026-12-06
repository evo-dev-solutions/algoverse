// Binary search tree with distinct integer keys, recorded as traces. Each step holds a copy of the whole tree
// and the value of the node being examined, so insertion, search, deletion and traversal can be replayed.

export interface BstNode {
  value: number;
  left: BstNode | null;
  right: BstNode | null;
}

export type BstAction = 'compare' | 'insert' | 'found' | 'miss' | 'delete' | 'visit' | 'done';

export interface BstStep {
  action: BstAction;
  /** Copy of the tree at this step. */
  root: BstNode | null;
  /** Value of the node this step looks at, or null. */
  node: number | null;
  message: string;
}

function clone(n: BstNode | null): BstNode | null {
  return n === null ? null : { value: n.value, left: clone(n.left), right: clone(n.right) };
}

export class BinarySearchTree {
  private root: BstNode | null = null;
  readonly steps: BstStep[] = [];

  constructor(initial: readonly number[] = []) {
    for (const v of initial) this.insert(v);
  }

  private record(action: BstAction, node: number | null, message: string): void {
    this.steps.push({ action, root: clone(this.root), node, message });
  }

  /** Inserts a key. Returns false when the key is already present. */
  insert(v: number): boolean {
    if (this.root === null) {
      this.root = { value: v, left: null, right: null };
      this.record('insert', v, `${v} becomes the root`);
      return true;
    }
    let cur: BstNode = this.root;
    for (;;) {
      this.record('compare', cur.value, `Compare ${v} with ${cur.value}`);
      if (v === cur.value) {
        this.record('found', cur.value, `${v} is already in the tree`);
        return false;
      }
      if (v < cur.value) {
        if (cur.left === null) {
          cur.left = { value: v, left: null, right: null };
          this.record('insert', v, `${v} is smaller: it becomes the left child of ${cur.value}`);
          return true;
        }
        cur = cur.left;
      } else {
        if (cur.right === null) {
          cur.right = { value: v, left: null, right: null };
          this.record('insert', v, `${v} is larger: it becomes the right child of ${cur.value}`);
          return true;
        }
        cur = cur.right;
      }
    }
  }

  /** Returns whether the key is present. */
  has(v: number): boolean {
    let cur = this.root;
    while (cur !== null) {
      this.record('compare', cur.value, `Compare ${v} with ${cur.value}`);
      if (v === cur.value) {
        this.record('found', cur.value, `Found ${v}`);
        return true;
      }
      cur = v < cur.value ? cur.left : cur.right;
    }
    this.record('miss', null, `${v} is not in the tree`);
    return false;
  }

  /** Removes a key. Leaves and single-child nodes are spliced out; a node with two children takes its in-order successor's value. */
  delete(v: number): boolean {
    if (!this.has(v)) return false;
    this.root = this.remove(this.root, v);
    this.record('delete', v, `${v} removed`);
    return true;
  }

  private remove(n: BstNode | null, v: number): BstNode | null {
    if (n === null) return null;
    if (v < n.value) {
      n.left = this.remove(n.left, v);
      return n;
    }
    if (v > n.value) {
      n.right = this.remove(n.right, v);
      return n;
    }
    if (n.left === null) return n.right;
    if (n.right === null) return n.left;
    let succ = n.right;
    while (succ.left !== null) succ = succ.left;
    this.record('compare', succ.value, `${n.value} has two children: its in-order successor is ${succ.value}`);
    n.value = succ.value;
    n.right = this.remove(n.right, succ.value);
    return n;
  }

  /** In-order traversal, one visit step per node. */
  inorder(): number[] {
    const out: number[] = [];
    const walk = (n: BstNode | null): void => {
      if (n === null) return;
      walk(n.left);
      out.push(n.value);
      this.record('visit', n.value, `Visit ${n.value} (in order)`);
      walk(n.right);
    };
    walk(this.root);
    return out;
  }

  height(): number {
    const h = (n: BstNode | null): number => (n === null ? 0 : 1 + Math.max(h(n.left), h(n.right)));
    return h(this.root);
  }

  get size(): number {
    const count = (n: BstNode | null): number => (n === null ? 0 : 1 + count(n.left) + count(n.right));
    return count(this.root);
  }

  /** True when every key in a left subtree is smaller than its node and every key in a right subtree is larger. */
  isValid(): boolean {
    const ok = (n: BstNode | null, lo: number, hi: number): boolean =>
      n === null || (n.value > lo && n.value < hi && ok(n.left, lo, n.value) && ok(n.right, n.value, hi));
    return ok(this.root, -Infinity, Infinity);
  }

  trace(): BstStep[] {
    this.record('done', null, `Done: ${this.size} keys, height ${this.height()}`);
    return this.steps;
  }
}
