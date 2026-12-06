// Scripted runs of the traced data structures, for the interface. Each run performs real operations on the
// structure in src/structures.ts or src/hashtable.ts and maps every recorded step to one shape the canvas can draw.
import { ChainedHashTable } from './hashtable';
import { MinHeap } from './priority-queue';
import { CircularQueue, LinkedList, Stack } from './structures';

export type DemoKind = 'stack' | 'queue' | 'list' | 'hash' | 'pq';

export interface DemoStep {
  action: string;
  message: string;
  /** Slots or values in order (stack bottom to top, queue slots, list nodes). Hash runs leave this empty. */
  items: (number | null)[];
  /** Indices touched by this step. */
  active: number[];
  /** Named pointers (TOP, FRONT, REAR, HEAD). -1 means unset. */
  pointers: Record<string, number>;
  /** Hash runs only: the keys in each bucket. Null for the other structures. */
  buckets: number[][] | null;
  /** Hash runs only: the bucket in use, or -1. */
  bucket: number;
}

/** Returns values[i], or the fallback when the data is shorter (sizes start at 5). */
function at(values: readonly number[], i: number, fallback: number): number {
  return values[i] ?? fallback;
}

function fromStructure(
  steps: { action: string; message: string; items: (number | null)[]; active: number[]; pointers: Record<string, number> }[],
): DemoStep[] {
  return steps.map((s) => ({
    action: s.action,
    message: s.message,
    items: s.items,
    active: s.active,
    pointers: s.pointers,
    buckets: null,
    bucket: -1,
  }));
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
    return fromStructure(s.trace().steps);
  }
  if (kind === 'queue') {
    const q = new CircularQueue(4);
    for (let i = 0; i < 4; i++) q.enqueue(at(values, i, target));
    q.enqueue(at(values, 4, target)); // rejected: the queue is full
    q.dequeue();
    q.dequeue();
    q.enqueue(at(values, 4, target)); // reuses a freed slot, REAR wraps around
    q.enqueue(at(values, 5, target));
    return fromStructure(q.trace().steps);
  }
  if (kind === 'list') {
    const l = new LinkedList();
    for (let i = 0; i < 5; i++) l.insertTail(at(values, i, target));
    l.insertHead(target);
    l.find(target);
    l.delete(at(values, 2, target));
    return fromStructure(l.trace().steps);
  }
  if (kind === 'pq') {
    const heap = new MinHeap();
    for (let i = 0; i < 6; i++) heap.insert(at(values, i, target));
    heap.peek();
    heap.extractMin();
    heap.insert(target);
    heap.extractMin();
    return heap.trace().map((s) => ({
      action: s.action,
      message: s.message,
      items: s.items,
      active: s.active,
      pointers: {},
      buckets: null,
      bucket: -1,
    }));
  }
  const h = new ChainedHashTable(4);
  for (let i = 0; i < 8; i++) h.set(at(values, i, target));
  h.has(target);
  h.delete(at(values, 1, target));
  return h.trace().steps.map((s) => ({
    action: s.action,
    message: s.message,
    items: [],
    active: [],
    pointers: {},
    buckets: s.buckets,
    bucket: s.bucket,
  }));
}
