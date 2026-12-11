// Array algorithms as traces. Each step is a full snapshot of the array, so the interface can replay
// forwards and backwards without running the algorithm again.

import type { Say } from './trace-text';

export type ArrayAction = 'start' | 'compare' | 'swap' | 'write' | 'found' | 'miss' | 'done';

export interface ArrayStep {
  values: number[];
  /** Positions being looked at in this step. */
  active: number[];
  /** Positions already in their final place. */
  settled: number[];
  action: ArrayAction;
  /** Which line of the code listing did this step, when the action alone is not enough (a pivot swap, say). */
  tag?: string;
  comparisons: number;
  swaps: number;
  /** A caption with this step's own values, for topics where the action alone says too little. */
  say?: Say;
}

export interface Trace {
  steps: ArrayStep[];
  /** For searches: the index found, or -1. Sorts return -1. */
  result: number;
}

/** Records every comparison, swap and write as a step. */
export class Recorder {
  readonly steps: ArrayStep[] = [];
  readonly a: number[];
  comparisons = 0;
  swaps = 0;
  private readonly settled = new Set<number>();

  constructor(values: readonly number[]) {
    this.a = [...values];
    this.snap('start', []);
  }

  get(i: number): number {
    return this.a[i] ?? 0;
  }

  /** Compares the values at two positions. */
  less(i: number, j: number, tag?: string): boolean {
    this.comparisons++;
    this.snap('compare', [i, j], tag);
    return this.get(i) < this.get(j);
  }

  /** Compares two values held outside the array (used by merge sort), shown at their original positions. */
  lessValues(x: number, xi: number, y: number, yi: number, tag?: string): boolean {
    this.comparisons++;
    this.snap('compare', [xi, yi], tag);
    return x < y;
  }

  /** Reads one position for a search. */
  see(i: number, tag?: string): number {
    this.comparisons++;
    this.snap('compare', [i], tag);
    return this.get(i);
  }

  swap(i: number, j: number, tag?: string): void {
    if (i === j) return;
    const t = this.get(i);
    this.a[i] = this.get(j);
    this.a[j] = t;
    this.swaps++;
    this.snap('swap', [i, j], tag);
  }

  write(i: number, v: number, tag?: string): void {
    this.a[i] = v;
    this.snap('write', [i], tag);
  }

  settle(i: number): void {
    this.settled.add(i);
  }

  /** Closes a sort: every position is settled, then a final step. */
  finishSort(): ArrayStep[] {
    for (let i = 0; i < this.a.length; i++) this.settled.add(i);
    this.snap('done', []);
    return this.steps;
  }

  end(action: 'found' | 'miss', active: number[], tag?: string, say?: Say): void {
    this.snap(action, active, tag, say);
  }

  /** Looks at several positions at once as one comparison (two pointers, say), with a caption. */
  look(active: number[], tag: string, say: Say): void {
    this.comparisons++;
    this.snap('compare', active, tag, say);
  }

  private snap(action: ArrayAction, active: number[], tag?: string, say?: Say): void {
    this.steps.push({
      values: [...this.a],
      active,
      settled: [...this.settled].sort((x, y) => x - y),
      action,
      ...(tag ? { tag } : {}),
      comparisons: this.comparisons,
      swaps: this.swaps,
      ...(say ? { say } : {}),
    });
  }
}

const sortTrace = (r: Recorder): Trace => ({ steps: r.finishSort(), result: -1 });

export function bubbleSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  const n = r.a.length;
  for (let end = n - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (r.less(j + 1, j)) {
        r.swap(j, j + 1);
        swapped = true;
      }
    }
    r.settle(end);
    // A pass with no swap means every value is already in order: stop early.
    if (!swapped) break;
  }
  return sortTrace(r);
}

export function insertionSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  for (let i = 1; i < r.a.length; i++) {
    for (let j = i; j > 0 && r.less(j, j - 1); j--) r.swap(j - 1, j);
  }
  return sortTrace(r);
}

/** Shell sort: insertion sort on values gap apart, the gap halved from n/2 down to 1 (Shell's original gaps). */
export function shellSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  const n = r.a.length;
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < n; i++) {
      for (let j = i; j >= gap && r.less(j, j - gap); j -= gap) r.swap(j - gap, j);
    }
  }
  return sortTrace(r);
}

export function selectionSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  const n = r.a.length;
  for (let i = 0; i < n; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) if (r.less(j, min)) min = j;
    r.swap(i, min);
    r.settle(i);
  }
  return sortTrace(r);
}

function mergeRange(r: Recorder, lo: number, hi: number): void {
  if (hi - lo < 2) return;
  const mid = (lo + hi) >> 1;
  mergeRange(r, lo, mid);
  mergeRange(r, mid, hi);
  const left = r.a.slice(lo, mid);
  const right = r.a.slice(mid, hi);
  let i = 0;
  let j = 0;
  let k = lo;
  while (i < left.length && j < right.length) {
    const rv = right[j] ?? 0;
    const lv = left[i] ?? 0;
    if (r.lessValues(rv, mid + j, lv, lo + i)) r.write(k++, right[j++] ?? 0);
    else r.write(k++, left[i++] ?? 0);
  }
  while (i < left.length) r.write(k++, left[i++] ?? 0, 'restLeft');
  while (j < right.length) r.write(k++, right[j++] ?? 0, 'restRight');
}

export function mergeSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  mergeRange(r, 0, r.a.length);
  return sortTrace(r);
}

/** How many values each first run holds; real Timsort picks 32 to 64 and finds runs already in order. */
export const TIM_RUN = 4;

/**
 * Timsort, simplified: insertion sort on short runs, then merges of runs side by side, doubling the width.
 * Real Timsort also finds runs that are already sorted and gallops through long one-sided merges.
 */
export function timSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  const n = r.a.length;
  for (let lo = 0; lo < n; lo += TIM_RUN) {
    const hi = Math.min(lo + TIM_RUN, n);
    for (let i = lo + 1; i < hi; i++) {
      for (let j = i; j > lo && r.less(j, j - 1, 'run'); j--) r.swap(j - 1, j, 'runSwap');
    }
  }
  for (let width = TIM_RUN; width < n; width *= 2) {
    for (let lo = 0; lo + width < n; lo += 2 * width) {
      const mid = lo + width;
      const hi = Math.min(lo + 2 * width, n);
      const left = r.a.slice(lo, mid);
      const right = r.a.slice(mid, hi);
      let i = 0;
      let j = 0;
      let k = lo;
      while (i < left.length && j < right.length) {
        const rv = right[j] ?? 0;
        const lv = left[i] ?? 0;
        if (r.lessValues(rv, mid + j, lv, lo + i)) r.write(k++, right[j++] ?? 0);
        else r.write(k++, left[i++] ?? 0);
      }
      while (i < left.length) r.write(k++, left[i++] ?? 0, 'restLeft');
      while (j < right.length) r.write(k++, right[j++] ?? 0, 'restRight');
    }
  }
  return sortTrace(r);
}

function partition(r: Recorder, lo: number, hi: number): number {
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (r.less(j, hi)) {
      r.swap(i, j);
      i++;
    }
  }
  r.swap(i, hi, 'pivot');
  r.settle(i);
  return i;
}

function quickRange(r: Recorder, lo: number, hi: number): void {
  if (lo > hi) return;
  if (lo === hi) {
    r.settle(lo);
    return;
  }
  const p = partition(r, lo, hi);
  quickRange(r, lo, p - 1);
  quickRange(r, p + 1, hi);
}

export function quickSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  quickRange(r, 0, r.a.length - 1);
  return sortTrace(r);
}

/** IntroSort sorts ranges of at most this many values by insertion. */
export const INTRO_SMALL = 4;

/** The depth budget: quicksort may split this many times before heap sort takes over, 2·⌊log2 n⌋ as in C++. */
export const introBudget = (n: number): number => 2 * Math.floor(Math.log2(Math.max(1, n)));

function introHeap(r: Recorder, lo: number, hi: number): void {
  const sift = (start: number, end: number): void => {
    let root = start;
    for (;;) {
      let child = lo + 2 * (root - lo) + 1;
      if (child > end) return;
      if (child + 1 <= end && r.less(child, child + 1, 'heapChild')) child++;
      if (!r.less(root, child, 'heapParent')) return;
      r.swap(root, child, 'heapSwap');
      root = child;
    }
  };
  for (let start = lo + Math.floor((hi - lo - 1) / 2); start >= lo; start--) sift(start, hi);
  for (let end = hi; end > lo; end--) {
    r.swap(lo, end, 'extract');
    r.settle(end);
    sift(lo, end - 1);
  }
  r.settle(lo);
}

function introRange(r: Recorder, lo: number, hi: number, depth: number): void {
  if (hi - lo < INTRO_SMALL) {
    for (let i = lo + 1; i <= hi; i++) {
      for (let j = i; j > lo && r.less(j, j - 1, 'small'); j--) r.swap(j - 1, j, 'smallSwap');
    }
    for (let i = lo; i <= hi; i++) r.settle(i);
    return;
  }
  if (depth === 0) {
    introHeap(r, lo, hi);
    return;
  }
  const p = partition(r, lo, hi);
  introRange(r, lo, p - 1, depth - 1);
  introRange(r, p + 1, hi, depth - 1);
}

/**
 * IntroSort, as in C++'s std::sort: quicksort while the depth budget lasts, heap sort on a range once it runs
 * out (so the worst case stays n log n), and insertion sort on short ranges.
 */
export function introSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  introRange(r, 0, r.a.length - 1, introBudget(r.a.length));
  return sortTrace(r);
}

function siftDown(r: Recorder, start: number, end: number): void {
  let root = start;
  for (;;) {
    let child = 2 * root + 1;
    if (child > end) return;
    if (child + 1 <= end && r.less(child, child + 1)) child++;
    if (!r.less(root, child, 'parent')) return;
    r.swap(root, child);
    root = child;
  }
}

export function heapSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  const n = r.a.length;
  if (n > 1) {
    for (let start = Math.floor((n - 2) / 2); start >= 0; start--) siftDown(r, start, n - 1);
    for (let end = n - 1; end > 0; end--) {
      r.swap(0, end, 'extract');
      r.settle(end);
      siftDown(r, 0, end - 1);
    }
  }
  return sortTrace(r);
}

/** Linear search: looks at each position in turn. Works on any array. */
export function linearSearch(values: readonly number[], target: number): Trace {
  const r = new Recorder(values);
  for (let i = 0; i < r.a.length; i++) {
    if (r.see(i) === target) {
      r.end('found', [i]);
      return { steps: r.steps, result: i };
    }
  }
  r.end('miss', []);
  return { steps: r.steps, result: -1 };
}

/** Binary search: needs the values sorted in ascending order. */
export function binarySearch(values: readonly number[], target: number): Trace {
  const r = new Recorder(values);
  let lo = 0;
  let hi = r.a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = r.see(mid);
    if (v === target) {
      r.end('found', [mid]);
      return { steps: r.steps, result: mid };
    }
    if (v < target) lo = mid + 1;
    else hi = mid - 1;
  }
  r.end('miss', []);
  return { steps: r.steps, result: -1 };
}

export const SORTS = {
  bubble: bubbleSort,
  insertion: insertionSort,
  shell: shellSort,
  selection: selectionSort,
  merge: mergeSort,
  tim: timSort,
  quick: quickSort,
  heap: heapSort,
  intro: introSort,
} as const;

export const SEARCHES = {
  linear: linearSearch,
  binary: binarySearch,
} as const;
