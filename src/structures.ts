// Linear data structures as traces. Every operation records full snapshots of the structure,
// so the interface can replay forwards and backwards exactly as the real code ran.

import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type StructureAction =
  | 'start'
  | 'push'
  | 'pop'
  | 'peek'
  | 'enqueue'
  | 'dequeue'
  | 'pushFront'
  | 'pushBack'
  | 'popFront'
  | 'popBack'
  | 'insert'
  | 'delete'
  | 'find'
  | 'visit'
  | 'error'
  | 'done';

export interface StructureStep {
  action: StructureAction;
  /** Stack and list: the values in order. Circular queue: one slot per position, null when empty. */
  items: (number | null)[];
  /** Indices touched by this step. */
  active: number[];
  /** Named pointers such as TOP, FRONT, REAR or HEAD. The value is an index, or -1 when the pointer is unset. */
  pointers: Record<string, number>;
  /** Short English description of this step. */
  message: string;
  /** The same description as a caption key and values, for translation. */
  say: Say;
  /** Which line of the code listing did this step, when the caption alone is not enough. */
  tag?: string;
}

export interface StructureTrace {
  steps: StructureStep[];
  /** Final contents as the operations left them. */
  final: (number | null)[];
  /** Whether every operation succeeded (no overflow or underflow). */
  ok: boolean;
}

/** Records steps for one structure. */
class Recorder {
  readonly steps: StructureStep[] = [];
  ok = true;

  push(
    action: StructureAction,
    items: (number | null)[],
    active: number[],
    pointers: Record<string, number>,
    key: TraceKey,
    vars: Vars = {},
    tag?: string,
  ): void {
    this.steps.push({
      action,
      items: [...items],
      active: [...active],
      pointers: { ...pointers },
      ...caption(key, vars),
      ...(tag ? { tag } : {}),
    });
  }
}

/** A last-in, first-out stack backed by an array, with an optional capacity. */
export class Stack {
  private readonly values: number[] = [];
  readonly recorder = new Recorder();

  constructor(
    readonly capacity: number = Infinity,
    initial: readonly number[] = [],
  ) {
    for (const v of initial) this.values.push(v);
    this.recorder.push('start', this.values, [], this.pointers(), 'tr_st_created');
  }

  private pointers(): Record<string, number> {
    return { TOP: this.values.length - 1 };
  }

  /** Adds a value on top. Rejects it when the stack is full. */
  push(v: number): boolean {
    if (this.values.length >= this.capacity) {
      this.recorder.ok = false;
      this.recorder.push('error', this.values, [], this.pointers(), 'tr_st_overflow', { v });
      return false;
    }
    this.values.push(v);
    this.recorder.push('push', this.values, [this.values.length - 1], this.pointers(), 'tr_st_push', {
      v,
      i: this.values.length - 1,
    });
    return true;
  }

  /** Removes and returns the top value, or undefined when the stack is empty. */
  pop(): number | undefined {
    if (this.values.length === 0) {
      this.recorder.ok = false;
      this.recorder.push('error', this.values, [], this.pointers(), 'tr_st_underflow');
      return undefined;
    }
    const top = this.values.length - 1;
    const v = this.values.pop() as number;
    this.recorder.push('pop', this.values, [top], this.pointers(), 'tr_st_pop', { v, i: this.values.length - 1 });
    return v;
  }

  /** Reads the top value without removing it. */
  peek(): number | undefined {
    if (this.values.length === 0) return undefined;
    const top = this.values.length - 1;
    this.recorder.push('peek', this.values, [top], this.pointers(), 'tr_st_peek', { v: this.values[top] ?? '' });
    return this.values[top];
  }

  get size(): number {
    return this.values.length;
  }

  toArray(): number[] {
    return [...this.values];
  }

  trace(): StructureTrace {
    const final: (number | null)[] = [...this.values];
    this.recorder.push('done', final, [], this.pointers(), 'tr_done');
    return { steps: this.recorder.steps, final, ok: this.recorder.ok };
  }
}

/** A fixed-size ring buffer queue. FRONT is the next value out, REAR the last value in. */
export class CircularQueue {
  private readonly slots: (number | null)[];
  private front = 0;
  private count = 0;
  readonly recorder = new Recorder();

  constructor(readonly capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('capacity must be a positive integer');
    this.slots = new Array<number | null>(capacity).fill(null);
    this.recorder.push('start', this.slots, [], this.pointers(), 'tr_q_created', { n: capacity });
  }

  private rear(): number {
    return this.count === 0 ? -1 : (this.front + this.count - 1) % this.capacity;
  }

  private pointers(): Record<string, number> {
    return { FRONT: this.count === 0 ? -1 : this.front, REAR: this.rear() };
  }

  enqueue(v: number): boolean {
    if (this.count === this.capacity) {
      this.recorder.ok = false;
      this.recorder.push('error', this.slots, [], this.pointers(), 'tr_q_overflow', { v });
      return false;
    }
    const idx = (this.front + this.count) % this.capacity;
    this.slots[idx] = v;
    this.count++;
    this.recorder.push('enqueue', this.slots, [idx], this.pointers(), 'tr_q_enqueue', { v, i: idx });
    return true;
  }

  dequeue(): number | undefined {
    if (this.count === 0) {
      this.recorder.ok = false;
      this.recorder.push('error', this.slots, [], this.pointers(), 'tr_q_underflow');
      return undefined;
    }
    const idx = this.front;
    const v = this.slots[idx] as number;
    this.slots[idx] = null;
    this.front = (this.front + 1) % this.capacity;
    this.count--;
    this.recorder.push('dequeue', this.slots, [idx], this.pointers(), 'tr_q_dequeue', { v, i: idx });
    return v;
  }

  get size(): number {
    return this.count;
  }

  /** Values in queue order, from FRONT to REAR. */
  toArray(): number[] {
    const out: number[] = [];
    for (let k = 0; k < this.count; k++) out.push(this.slots[(this.front + k) % this.capacity] as number);
    return out;
  }

  trace(): StructureTrace {
    const final = [...this.slots];
    this.recorder.push('done', final, [], this.pointers(), 'tr_done');
    return { steps: this.recorder.steps, final, ok: this.recorder.ok };
  }
}

/**
 * A double-ended queue in a fixed ring of slots: values go in and out at both ends. FRONT moves back one slot
 * (wrapping round) to add in front, and forward to remove from the front; BACK is the slot after the last value.
 */
export class Deque {
  private readonly slots: (number | null)[];
  private front = 0;
  private count = 0;
  readonly recorder = new Recorder();

  constructor(readonly capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('capacity must be a positive integer');
    this.slots = new Array<number | null>(capacity).fill(null);
    this.recorder.push('start', this.slots, [], this.pointers(), 'tr_dq_created', { n: capacity });
  }

  private pointers(): Record<string, number> {
    const empty = this.count === 0;
    return { FRONT: empty ? -1 : this.front, BACK: empty ? -1 : (this.front + this.count - 1) % this.capacity };
  }

  private full(v: number): boolean {
    if (this.count < this.capacity) return false;
    this.recorder.ok = false;
    this.recorder.push('error', this.slots, [], this.pointers(), 'tr_dq_full', { v });
    return true;
  }

  private empty(): boolean {
    if (this.count > 0) return false;
    this.recorder.ok = false;
    this.recorder.push('error', this.slots, [], this.pointers(), 'tr_dq_empty');
    return true;
  }

  pushFront(v: number): boolean {
    if (this.full(v)) return false;
    this.front = (this.front - 1 + this.capacity) % this.capacity;
    this.slots[this.front] = v;
    this.count++;
    this.recorder.push('pushFront', this.slots, [this.front], this.pointers(), 'tr_dq_push_front', { v, i: this.front });
    return true;
  }

  pushBack(v: number): boolean {
    if (this.full(v)) return false;
    const idx = (this.front + this.count) % this.capacity;
    this.slots[idx] = v;
    this.count++;
    this.recorder.push('pushBack', this.slots, [idx], this.pointers(), 'tr_dq_push_back', { v, i: idx });
    return true;
  }

  popFront(): number | undefined {
    if (this.empty()) return undefined;
    const idx = this.front;
    const v = this.slots[idx] as number;
    this.slots[idx] = null;
    this.front = (this.front + 1) % this.capacity;
    this.count--;
    this.recorder.push('popFront', this.slots, [idx], this.pointers(), 'tr_dq_pop_front', { v, i: idx });
    return v;
  }

  popBack(): number | undefined {
    if (this.empty()) return undefined;
    const idx = (this.front + this.count - 1) % this.capacity;
    const v = this.slots[idx] as number;
    this.slots[idx] = null;
    this.count--;
    this.recorder.push('popBack', this.slots, [idx], this.pointers(), 'tr_dq_pop_back', { v, i: idx });
    return v;
  }

  /** Values from FRONT to BACK. */
  toArray(): number[] {
    const out: number[] = [];
    for (let k = 0; k < this.count; k++) out.push(this.slots[(this.front + k) % this.capacity] as number);
    return out;
  }

  trace(): StructureTrace {
    const final = [...this.slots];
    this.recorder.push('done', final, [], this.pointers(), 'tr_done');
    return { steps: this.recorder.steps, final, ok: this.recorder.ok };
  }
}

interface Node {
  value: number;
}

/** A singly linked list. The array of nodes stands in for pointers; each step shows which nodes are linked. */
export class LinkedList {
  private nodes: Node[] = [];
  readonly recorder = new Recorder();

  constructor(initial: readonly number[] = []) {
    for (const v of initial) this.nodes.push({ value: v });
    this.recorder.push('start', this.values(), [], this.pointers(), 'tr_l_created');
  }

  private values(): number[] {
    return this.nodes.map((n) => n.value);
  }

  private pointers(): Record<string, number> {
    return { HEAD: this.nodes.length === 0 ? -1 : 0 };
  }

  /** Inserts at the head: the new node points at the old head, then HEAD moves to it. */
  insertHead(v: number): void {
    this.nodes.unshift({ value: v });
    this.recorder.push('insert', this.values(), [0], this.pointers(), 'tr_l_head', { v });
  }

  /** Inserts at the tail by walking to the last node. */
  insertTail(v: number): void {
    for (let i = 0; i < this.nodes.length; i++) {
      this.recorder.push('visit', this.values(), [i], this.pointers(), 'tr_l_walk', { i });
    }
    const wasEmpty = this.nodes.length === 0;
    this.nodes.push({ value: v });
    const idx = this.nodes.length - 1;
    this.recorder.push(
      'insert',
      this.values(),
      [idx],
      this.pointers(),
      'tr_l_tail',
      { v, i: idx },
      wasEmpty ? 'tailEmpty' : undefined,
    );
  }

  /** Deletes the first node holding v. Returns whether it was found. */
  delete(v: number): boolean {
    for (let i = 0; i < this.nodes.length; i++) {
      this.recorder.push('visit', this.values(), [i], this.pointers(), 'tr_l_check', { i, v: this.nodes[i]?.value ?? '' });
      if (this.nodes[i]?.value === v) {
        this.nodes.splice(i, 1);
        this.recorder.push(
          'delete',
          this.values(),
          [i],
          this.pointers(),
          'tr_l_unlink',
          { i, v },
          i === 0 ? 'unlinkHead' : undefined,
        );
        return true;
      }
    }
    this.recorder.ok = false;
    this.recorder.push('error', this.values(), [], this.pointers(), 'tr_l_miss', { v });
    return false;
  }

  /** Finds the first node holding v and returns its index, or -1. */
  find(v: number): number {
    for (let i = 0; i < this.nodes.length; i++) {
      this.recorder.push('visit', this.values(), [i], this.pointers(), 'tr_l_compare', { i, x: this.nodes[i]?.value ?? '', v });
      if (this.nodes[i]?.value === v) {
        this.recorder.push('find', this.values(), [i], this.pointers(), 'tr_l_found', { v, i });
        return i;
      }
    }
    this.recorder.push('error', this.values(), [], this.pointers(), 'tr_l_miss', { v }, 'findMiss');
    return -1;
  }

  get size(): number {
    return this.nodes.length;
  }

  toArray(): number[] {
    return this.values();
  }

  trace(): StructureTrace {
    const final: (number | null)[] = this.values();
    this.recorder.push('done', final, [], this.pointers(), 'tr_done');
    return { steps: this.recorder.steps, final, ok: this.recorder.ok };
  }
}
