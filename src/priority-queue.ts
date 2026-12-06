// Binary min-heap used as a priority queue, recorded as traces. Each step holds the full heap array,
// so sift-up and sift-down can be replayed forwards and backwards.

export type HeapAction = 'start' | 'insert' | 'compare' | 'swap' | 'extract' | 'peek' | 'done';

export interface HeapStep {
  action: HeapAction;
  /** The heap array: index 0 is the root (the smallest value). */
  items: number[];
  /** Indices touched by this step. */
  active: number[];
  message: string;
}

/** Min-heap. Values are integers; the smallest comes out first. */
export class MinHeap {
  private heap: number[] = [];
  readonly steps: HeapStep[] = [];

  constructor(initial: readonly number[] = []) {
    this.record('start', [], 'Empty min-heap');
    for (const v of initial) this.insert(v);
  }

  private record(action: HeapAction, active: number[], message: string): void {
    this.steps.push({ action, items: [...this.heap], active: [...active], message });
  }

  /** Adds a value and sifts it up until its parent is smaller. */
  insert(v: number): void {
    this.heap.push(v);
    let i = this.heap.length - 1;
    this.record('insert', [i], `Insert ${v} at the end (index ${i}), then sift it up`);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      this.record('compare', [i, parent], `Compare ${this.heap[i]} with its parent ${this.heap[parent]}`);
      if ((this.heap[parent] as number) <= (this.heap[i] as number)) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  /** Returns the smallest value without removing it, or undefined when empty. */
  peek(): number | undefined {
    if (this.heap.length === 0) return undefined;
    this.record('peek', [0], `Peek: the root is the smallest value, ${this.heap[0]}`);
    return this.heap[0];
  }

  /** Removes and returns the smallest value: the last value moves to the root and sifts down. */
  extractMin(): number | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0] as number;
    const last = this.heap.pop() as number;
    if (this.heap.length === 0) {
      this.record('extract', [], `Extract ${top}: the heap is now empty`);
      return top;
    }
    this.heap[0] = last;
    this.record('extract', [0], `Extract ${top}: move ${last} to the root, then sift it down`);
    let i = 0;
    const n = this.heap.length;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let smallest = i;
      if (l < n) {
        this.record('compare', [l, smallest], `Compare left child ${this.heap[l]} with ${this.heap[smallest]}`);
        if ((this.heap[l] as number) < (this.heap[smallest] as number)) smallest = l;
      }
      if (r < n) {
        this.record('compare', [r, smallest], `Compare right child ${this.heap[r]} with ${this.heap[smallest]}`);
        if ((this.heap[r] as number) < (this.heap[smallest] as number)) smallest = r;
      }
      if (smallest === i) break;
      this.swap(i, smallest);
      i = smallest;
    }
    return top;
  }

  private swap(a: number, b: number): void {
    const t = this.heap[a] as number;
    this.heap[a] = this.heap[b] as number;
    this.heap[b] = t;
    this.record('swap', [a, b], `Swap ${this.heap[a]} and ${this.heap[b]}`);
  }

  get size(): number {
    return this.heap.length;
  }

  /** The heap array as it is now. */
  toArray(): number[] {
    return [...this.heap];
  }

  /** True when every parent is less than or equal to its children. */
  isValid(): boolean {
    for (let i = 1; i < this.heap.length; i++) {
      if ((this.heap[(i - 1) >> 1] as number) > (this.heap[i] as number)) return false;
    }
    return true;
  }

  trace(): HeapStep[] {
    this.record('done', [], `Done: ${this.heap.length} values in the heap`);
    return this.steps;
  }
}
