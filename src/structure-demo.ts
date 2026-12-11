// Scripted runs of the traced data structures, for the interface. Each run performs real operations on a
// structure (stack, queue, list, heap, hash tables, binary search tree) and maps every recorded step to one
// shape the canvas can draw.
import { AvlTree } from './avl';
import { TRIE_SETS, Trie, type TrieView } from './trie';
import { BinarySearchTree, type BstNode } from './bst';
import { ChainedHashTable } from './hashtable';
import { OpenHashTable } from './hashtable-open';
import { MinHeap } from './priority-queue';
import { CircularQueue, Deque, LinkedList, Stack } from './structures';
import type { Say } from './trace-text';

export type DemoKind = 'stack' | 'queue' | 'deque' | 'list' | 'hash' | 'pq' | 'open' | 'bst' | 'avl' | 'trie';

export interface DemoStep {
  action: string;
  message: string;
  /** The message as a caption key and values, so the page can show it in the learner's language. */
  say: Say;
  /** Which line of the code listing did this step, when the caption alone is not enough. */
  tag?: string;
  /** Slots or values in order (stack bottom to top, queue or open-addressing slots, list nodes, heap array). */
  items: (number | null)[];
  /** Indices touched by this step. */
  active: number[];
  /** Named pointers (TOP, FRONT, REAR, HEAD). -1 means unset. */
  pointers: Record<string, number>;
  /** Chained hash table only: the keys in each bucket. */
  buckets: number[][] | null;
  /** Chained hash table only: the bucket in use, or -1. */
  bucket: number;
  /** Open addressing only: true for slots holding a tombstone. */
  dead: boolean[] | null;
  /** Binary search tree only: a copy of the tree at this step. */
  tree: BstNode | null;
  /** Binary search tree only: the value of the node being examined, or null. */
  focus: number | null;
  /** Trie only: a copy of the trie, and the letters from the root to the node in focus. */
  trie: TrieView | null;
  prefix: string | null;
}

/** A step with every structure-specific field empty; callers fill in what their structure records. */
function step(fields: Partial<DemoStep> & Pick<DemoStep, 'action' | 'message' | 'say'>): DemoStep {
  return {
    items: [],
    active: [],
    pointers: {},
    buckets: null,
    bucket: -1,
    dead: null,
    tree: null,
    focus: null,
    trie: null,
    prefix: null,
    ...fields,
  };
}

/** Returns values[i], or the fallback when the data is shorter (sizes start at 5). */
function at(values: readonly number[], i: number, fallback: number): number {
  return values[i] ?? fallback;
}

function countNodes(n: BstNode | null): number {
  return n === null ? 0 : 1 + countNodes(n.left) + countNodes(n.right);
}

/** Number of live values the structure holds at this step (tombstones and empty slots are not counted). */
export function demoCount(kind: DemoKind, s: DemoStep): number {
  if (kind === 'hash') return s.buckets?.flat().length ?? 0;
  if (kind === 'bst' || kind === 'avl') return countNodes(s.tree);
  if (kind === 'trie') {
    const words = (n: TrieView | null): number => (n ? (n.end ? 1 : 0) + n.kids.reduce((a, k) => a + words(k), 0) : 0);
    return words(s.trie);
  }
  if (kind === 'open') return s.items.filter((v, i) => v !== null && s.dead?.[i] !== true).length;
  return s.items.filter((v) => v !== null).length;
}

/** Runs the scripted demo for one structure and returns its steps, ending with a 'done' step. */
export function runDemo(kind: DemoKind, values: readonly number[], target: number): DemoStep[] {
  if (kind === 'stack') {
    const s = new Stack(6);
    for (let i = 0; i < 4; i++) s.push(at(values, i, target));
    s.pop();
    s.pop();
    s.push(target);
    s.peek();
    return s.trace().steps.map((x) => step(x));
  }
  if (kind === 'queue') {
    const q = new CircularQueue(4);
    for (let i = 0; i < 4; i++) q.enqueue(at(values, i, target));
    q.enqueue(at(values, 4, target)); // rejected: the queue is full
    q.dequeue();
    q.dequeue();
    q.enqueue(at(values, 4, target)); // reuses a freed slot, REAR wraps around
    q.enqueue(at(values, 5, target));
    return q.trace().steps.map((x) => step(x));
  }
  if (kind === 'deque') {
    // Both ends in turn: FRONT wraps backwards round the ring on the first push in front.
    const d = new Deque(5);
    d.pushBack(at(values, 0, target));
    d.pushBack(at(values, 1, target));
    d.pushFront(at(values, 2, target));
    d.pushFront(at(values, 3, target));
    d.popBack();
    d.pushBack(at(values, 4, target));
    d.pushFront(target);
    d.pushBack(at(values, 5, target)); // rejected: all five slots are taken
    d.popFront();
    d.popFront();
    return d.trace().steps.map((x) => step(x));
  }
  if (kind === 'list') {
    const l = new LinkedList();
    for (let i = 0; i < 5; i++) l.insertTail(at(values, i, target));
    l.insertHead(target);
    l.find(target);
    l.delete(at(values, 2, target));
    return l.trace().steps.map((x) => step(x));
  }
  if (kind === 'pq') {
    const heap = new MinHeap();
    for (let i = 0; i < 6; i++) heap.insert(at(values, i, target));
    heap.peek();
    heap.extractMin();
    heap.insert(target);
    heap.extractMin();
    return heap.trace().map((x) => step({ action: x.action, message: x.message, say: x.say, items: x.items, active: x.active }));
  }
  if (kind === 'open') {
    // The second key is the first plus the capacity, so both share a home slot: a guaranteed collision.
    // Deleting the first key leaves a tombstone that the search for the second key must probe past.
    const first = at(values, 0, target);
    const table = new OpenHashTable(8);
    table.set(first);
    table.set(first + 8);
    table.set(at(values, 1, target));
    table.set(at(values, 2, target));
    table.delete(first);
    table.has(first + 8);
    table.set(target);
    return table.trace().map((x) =>
      step({
        action: x.action,
        message: x.message,
        say: x.say,
        items: x.slots,
        dead: x.tombstones,
        active: x.slot >= 0 ? [x.slot] : [],
        ...(x.tag ? { tag: x.tag } : {}),
      }),
    );
  }
  if (kind === 'trie') {
    // A set of words that share prefixes, then a word, a prefix that is not a word, a prefix query and a miss.
    const words = TRIE_SETS[Math.abs(values[0] ?? 0) % TRIE_SETS.length] ?? TRIE_SETS[0] ?? [];
    const trie = new Trie();
    for (const word of words) trie.insert(word);
    const first = words[0] ?? 'A';
    trie.has(words[2] ?? first);
    trie.has(first.slice(0, 2));
    trie.startsWith((words[4] ?? first).slice(0, 2));
    trie.has(`${first[0] ?? 'A'}X`);
    return trie.trace().map((x) =>
      step({
        action: x.action,
        message: x.message,
        say: x.say,
        trie: x.root,
        prefix: x.path,
        ...(x.tag ? { tag: x.tag } : {}),
      }),
    );
  }
  if (kind === 'avl') {
    // Keys in rising order: a plain search tree would become a list, the AVL tree rotates to stay balanced.
    const tree = new AvlTree();
    const keys = [...new Set(values.slice(0, 7))].sort((a, b) => a - b);
    for (const k of keys) tree.insert(k);
    tree.insert(target);
    tree.has(target);
    return tree
      .trace()
      .map((x) =>
        step({ action: x.action, message: x.message, say: x.say, tree: x.root, focus: x.node, ...(x.tag ? { tag: x.tag } : {}) }),
      );
  }
  if (kind === 'bst') {
    const tree = new BinarySearchTree();
    for (let i = 0; i < 7; i++) tree.insert(at(values, i, target));
    tree.has(target);
    tree.delete(at(values, 0, target)); // the root: usually the two-children case, replaced by its successor
    tree.inorder();
    return tree
      .trace()
      .map((x) =>
        step({ action: x.action, message: x.message, say: x.say, tree: x.root, focus: x.node, ...(x.tag ? { tag: x.tag } : {}) }),
      );
  }
  const h = new ChainedHashTable(4);
  for (let i = 0; i < 8; i++) h.set(at(values, i, target));
  h.has(target);
  h.delete(at(values, 1, target));
  return h.trace().steps.map((x) =>
    step({
      action: x.action,
      message: x.message,
      say: x.say,
      buckets: x.buckets,
      bucket: x.bucket,
      ...(x.tag ? { tag: x.tag } : {}),
    }),
  );
}
