// Code listings shown next to the stage: a clean TypeScript version of each algorithm, written to be read.
// A line that does a kind of step ends with a marker such as `// @swap` or `// @tr_dp_lcs_match` (a step's action
// or caption key); the page strips the markers and lights the line that matches the current step. The unit tests
// run every listing on random inputs and check it gives the same result as the traced algorithm, and that every
// step of the trace has a line to light, so the code and the animation cannot drift apart.

export interface Listing {
  /** The function's name, as called in the example. */
  fn: string;
  /** TypeScript source with `@key` markers in trailing comments. */
  source: string;
  /** Example arguments and the result the function returns for them; for a class, its constructor arguments and
   * the results of the calls below. */
  args: unknown[];
  expected: unknown;
  /** For a class: the variable the example uses and the method calls it makes, in order. */
  calls?: { name: string; steps: [string, ...unknown[]][] };
}

type E = { u: number; v: number; w: number };
const sampleEdges: E[] = [
  { u: 0, v: 1, w: 3 },
  { u: 1, v: 2, w: 1 },
  { u: 0, v: 2, w: 2 },
  { u: 2, v: 3, w: 4 },
  { u: 1, v: 3, w: 5 },
];

export const LISTINGS: Record<string, Listing> = {
  linear: {
    fn: 'linearSearch',
    args: [[7, 3, 9, 4], 9],
    expected: 2,
    source: `/** The index of target in values, or -1. Looks at each position in turn. */
function linearSearch(values: number[], target: number): number {
  for (let i = 0; i < values.length; i++) {
    if (values[i] === target) { // @compare
      return i; // @found
    }
  }
  return -1; // not there @miss
}`,
  },
  binary: {
    fn: 'binarySearch',
    args: [[3, 4, 7, 9, 12], 9],
    expected: 3,
    source: `/** values must be sorted. Returns an index of target, or -1. */
function binarySearch(values: number[], target: number): number {
  let lo = 0;
  let hi = values.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; // the middle of what is left
    const v = values[mid]; // @compare
    if (v === target) return mid; // @found
    if (v < target) lo = mid + 1; // the target can only be to the right
    else hi = mid - 1; // or to the left
  }
  return -1; // nothing left to look at @miss
}`,
  },
  jump: {
    fn: 'jumpSearch',
    args: [[1, 3, 4, 7, 9, 12, 15, 20, 23], 15],
    expected: 6,
    source: `/** values must be sorted. Checks the last value of each block of about √n, then scans one block. */
function jumpSearch(values: number[], target: number): number {
  const n = values.length;
  if (n === 0) return -1; // nothing to search @empty
  const block = Math.max(1, Math.floor(Math.sqrt(n)));
  let prev = 0;
  let next = block;
  while (values[Math.min(next, n) - 1] < target) { // the last value of this block is too small @block
    prev = next;
    next += block;
    if (prev >= n) return -1; // past the end: target is larger than every value @past
  }
  for (let i = prev; i < Math.min(next, n); i++) {
    if (values[i] === target) return i; // scan the one block that can hold it @compare @found
  }
  return -1; // not in that block @miss
}`,
  },
  interpolation: {
    fn: 'interpolationSearch',
    args: [[10, 20, 30, 40, 50, 60], 40],
    expected: 3,
    source: `/** values must be sorted. Guesses where target sits from its value, the way you open a phone book. */
function interpolationSearch(values: number[], target: number): number {
  let lo = 0;
  let hi = values.length - 1;
  while (lo <= hi && target >= values[lo] && target <= values[hi]) {
    const a = values[lo];
    const b = values[hi];
    // Where target would be if the values rose evenly from a to b.
    const pos = a === b ? lo : lo + Math.floor(((target - a) * (hi - lo)) / (b - a));
    const v = values[pos]; // @compare
    if (v === target) return pos; // @found
    if (v < target) lo = pos + 1;
    else hi = pos - 1;
  }
  return -1; // target is outside what is left: not there @miss
}`,
  },
  exponential: {
    fn: 'exponentialSearch',
    args: [[2, 3, 5, 8, 13, 21, 34, 55], 13],
    expected: 4,
    source: `/** values must be sorted. Doubles a bound until it passes target, then binary searches below it. */
function exponentialSearch(values: number[], target: number): number {
  const n = values.length;
  if (n === 0) return -1; // nothing to search @empty
  if (values[0] === target) return 0; // @first
  let bound = 1;
  while (bound < n) {
    const v = values[bound]; // @bound
    if (v === target) return bound; // @boundFound
    if (v > target) break; // target lies below this bound
    bound *= 2;
  }
  // Binary search between the last two bounds.
  let lo = bound >> 1;
  let hi = Math.min(bound, n - 1);
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = values[mid]; // @compare
    if (v === target) return mid; // @found
    if (v < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1; // @miss
}`,
  },
  window: {
    fn: 'bestWindow',
    args: [[4, 2, 7, 1, 8, 3], 3],
    expected: 2,
    source: `/** The start of the k neighbouring values with the largest sum (the first on a tie), or -1. */
function bestWindow(a: number[], k: number): number {
  if (a.length === 0) return -1; // @tr_sw_empty
  k = Math.max(1, Math.min(Math.floor(k), a.length));
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i]; // the first window, value by value @grow
  let best = sum;
  let start = 0;
  for (let i = k; i < a.length; i++) {
    sum += a[i] - a[i - k]; // one value in, one out: two reads per slide @worse
    if (sum > best) [best, start] = [sum, i - k + 1]; // @better
  }
  return start; // @found
}`,
  },
  pair: {
    fn: 'pairSum',
    args: [[1, 3, 4, 6, 8, 11], 10],
    expected: 2,
    source: `/** values must be sorted. Returns the left index of a pair adding up to target, or -1. */
function pairSum(values: number[], target: number): number {
  let lo = 0;
  let hi = values.length - 1;
  while (lo < hi) {
    const sum = values[lo] + values[hi];
    if (sum === target) return lo; // the pair is values[lo] and values[hi] @found
    if (sum < target) lo++; // too small, even with the largest partner left @less
    else hi--; // too big, even with the smallest partner left @more
  }
  return -1; // the pointers met @miss
}`,
  },
  lower: {
    fn: 'lowerBound',
    args: [[1, 3, 3, 3, 8, 9], 3],
    expected: 1,
    source: `/** values must be sorted. The first position whose value is at least target, or values.length. */
function lowerBound(values: number[], target: number): number {
  let lo = 0;
  let hi = values.length; // the answer is always in lo..hi
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (values[mid] >= target) hi = mid; // mid may be the answer: keep it @left
    else lo = mid + 1; // mid and everything before it are too small @right
  }
  return lo; // the range is empty: lo is the answer @found @miss
}`,
  },
  ternary: {
    fn: 'ternarySearch',
    args: [[1, 4, 7, 9, 12, 15, 18], 15],
    expected: 5,
    source: `/** values must be sorted. Looks a third of the way in from each end, then keeps one third. */
function ternarySearch(values: number[], target: number): number {
  let lo = 0;
  let hi = values.length - 1;
  while (lo <= hi) {
    const third = Math.floor((hi - lo) / 3);
    const m1 = lo + third;
    const m2 = hi - third;
    const v1 = values[m1]; // @compare
    if (v1 === target) return m1; // @found
    const v2 = values[m2]; // @second
    if (v2 === target) return m2; // @secondFound
    if (target < v1) hi = m1 - 1; // keep the first third
    else if (target > v2) lo = m2 + 1; // the last third
    else {
      lo = m1 + 1; // or the middle one
      hi = m2 - 1;
    }
  }
  return -1; // @miss
}`,
  },
  bubble: {
    fn: 'bubbleSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function bubbleSort(a: number[]): number[] {
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (a[j + 1] < a[j]) { // @compare
        [a[j], a[j + 1]] = [a[j + 1], a[j]]; // @swap
        swapped = true;
      }
    }
    // a[end] now holds the largest value left: it is in place.
    if (!swapped) break; // a pass with no swap: already sorted
  }
  return a; // @done
}`,
  },
  insertion: {
    fn: 'insertionSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function insertionSort(a: number[]): number[] {
  for (let i = 1; i < a.length; i++) {
    // Slide a[i] left while the value before it is larger.
    for (let j = i; j > 0 && a[j] < a[j - 1]; j--) { // @compare
      [a[j - 1], a[j]] = [a[j], a[j - 1]]; // @swap
    }
  }
  return a; // @done
}`,
  },
  shell: {
    fn: 'shellSort',
    args: [[5, 2, 9, 1, 7, 3]],
    expected: [1, 2, 3, 5, 7, 9],
    source: `function shellSort(a: number[]): number[] {
  // Insertion sort on values gap apart; the gap is halved until it is 1.
  for (let gap = Math.floor(a.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < a.length; i++) {
      for (let j = i; j >= gap && a[j] < a[j - gap]; j -= gap) { // @compare
        [a[j - gap], a[j]] = [a[j], a[j - gap]]; // @swap
      }
    }
  }
  return a; // @done
}`,
  },
  selection: {
    fn: 'selectionSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function selectionSort(a: number[]): number[] {
  for (let i = 0; i < a.length; i++) {
    let min = i; // the smallest value seen so far in a[i..]
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[min]) min = j; // @compare
    }
    [a[i], a[min]] = [a[min], a[i]]; // it goes to position i @swap
  }
  return a; // @done
}`,
  },
  merge: {
    fn: 'mergeSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function mergeSort(a: number[], lo = 0, hi = a.length): number[] {
  if (hi - lo < 2) return a; // one value is already sorted
  const mid = (lo + hi) >> 1;
  mergeSort(a, lo, mid);
  mergeSort(a, mid, hi);
  // Merge the two sorted halves back into a[lo..hi).
  const left = a.slice(lo, mid);
  const right = a.slice(mid, hi);
  let i = 0;
  let j = 0;
  let k = lo;
  while (i < left.length && j < right.length) {
    const takeRight = right[j] < left[i]; // ties take the left value: stable @compare
    a[k++] = takeRight ? right[j++] : left[i++]; // @write
  }
  while (i < left.length) a[k++] = left[i++]; // copy what is left of either half @restLeft
  while (j < right.length) a[k++] = right[j++]; // @restRight
  return a; // @done
}`,
  },
  tim: {
    fn: 'timSort',
    args: [[5, 2, 9, 1, 7, 3]],
    expected: [1, 2, 3, 5, 7, 9],
    source: `function timSort(a: number[], run = 4): number[] {
  // 1. Sort each short run by insertion: short arrays are where insertion sort is fast.
  for (let lo = 0; lo < a.length; lo += run) {
    const hi = Math.min(lo + run, a.length);
    for (let i = lo + 1; i < hi; i++) {
      for (let j = i; j > lo && a[j] < a[j - 1]; j--) { // @run
        [a[j - 1], a[j]] = [a[j], a[j - 1]]; // @runSwap
      }
    }
  }
  // 2. Merge sorted runs side by side, doubling their width each pass.
  for (let width = run; width < a.length; width *= 2) {
    for (let lo = 0; lo + width < a.length; lo += 2 * width) {
      const mid = lo + width;
      const left = a.slice(lo, mid);
      const right = a.slice(mid, Math.min(lo + 2 * width, a.length));
      let i = 0;
      let j = 0;
      let k = lo;
      while (i < left.length && j < right.length) {
        const takeRight = right[j] < left[i]; // ties take the left value: stable @compare
        a[k++] = takeRight ? right[j++] : left[i++]; // @write
      }
      while (i < left.length) a[k++] = left[i++]; // @restLeft
      while (j < right.length) a[k++] = right[j++]; // @restRight
    }
  }
  return a; // @done
}`,
  },
  quick: {
    fn: 'quickSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function quickSort(a: number[], lo = 0, hi = a.length - 1): number[] {
  if (lo >= hi) return a;
  const pivot = a[hi]; // this version takes the last value as the pivot
  let i = lo; // a[lo..i) holds the values smaller than the pivot
  for (let j = lo; j < hi; j++) {
    if (a[j] < pivot) { // @compare
      [a[i], a[j]] = [a[j], a[i]]; // @swap
      i++;
    }
  }
  [a[i], a[hi]] = [a[hi], a[i]]; // the pivot lands in its final place @pivot
  quickSort(a, lo, i - 1);
  quickSort(a, i + 1, hi);
  return a; // @done
}`,
  },
  heap: {
    fn: 'heapSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function heapSort(a: number[]): number[] {
  const n = a.length;
  // Build a max-heap: every parent at least as large as its children.
  for (let start = Math.floor((n - 2) / 2); start >= 0; start--) siftDown(a, start, n - 1);
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]]; // the largest value goes to the end @extract
    siftDown(a, 0, end - 1);
  }
  return a; // @done
}

function siftDown(a: number[], root: number, end: number): void {
  for (;;) {
    let child = 2 * root + 1;
    if (child > end) return;
    if (child + 1 <= end && a[child] < a[child + 1]) child++; // the larger child @compare
    if (a[root] >= a[child]) return; // the parent is not smaller: done @parent
    [a[root], a[child]] = [a[child], a[root]]; // @swap
    root = child;
  }
}`,
  },
  intro: {
    fn: 'introSort',
    args: [[5, 2, 9, 1, 7, 3, 8, 6]],
    expected: [1, 2, 3, 5, 6, 7, 8, 9],
    source: `function introSort(a: number[]): number[] {
  // Quicksort may split 2·⌊log2 n⌋ times; past that, heap sort finishes the range.
  sortRange(a, 0, a.length - 1, 2 * Math.floor(Math.log2(Math.max(1, a.length))));
  return a; // @done
}

function sortRange(a: number[], lo: number, hi: number, depth: number): void {
  if (hi - lo < 4) {
    // Four values or fewer: insertion sort beats more splitting.
    for (let i = lo + 1; i <= hi; i++) {
      for (let j = i; j > lo && a[j] < a[j - 1]; j--) { // @small
        [a[j - 1], a[j]] = [a[j], a[j - 1]]; // @smallSwap
      }
    }
    return;
  }
  if (depth === 0) return heapRange(a, lo, hi); // too deep: bad pivots, so switch to heap sort
  const pivot = a[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (a[j] < pivot) { // @compare
      [a[i], a[j]] = [a[j], a[i]]; // @swap
      i++;
    }
  }
  [a[i], a[hi]] = [a[hi], a[i]]; // the pivot lands in its final place @pivot
  sortRange(a, lo, i - 1, depth - 1);
  sortRange(a, i + 1, hi, depth - 1);
}

function heapRange(a: number[], lo: number, hi: number): void {
  const sift = (root: number, end: number): void => {
    for (;;) {
      let child = lo + 2 * (root - lo) + 1; // children counted from lo
      if (child > end) return;
      if (child + 1 <= end && a[child] < a[child + 1]) child++; // @heapChild
      if (a[root] >= a[child]) return; // @heapParent
      [a[root], a[child]] = [a[child], a[root]]; // @heapSwap
      root = child;
    }
  };
  for (let start = lo + Math.floor((hi - lo - 1) / 2); start >= lo; start--) sift(start, hi);
  for (let end = hi; end > lo; end--) {
    [a[lo], a[end]] = [a[end], a[lo]]; // the largest goes to the end of the range @extract
    sift(lo, end - 1);
  }
}`,
  },
  counting: {
    fn: 'countingSort',
    args: [[4, 1, 3, 1, 2]],
    expected: [1, 1, 2, 3, 4],
    source: `/** Sorts whole numbers by counting how often each value appears. No two values are ever compared. */
function countingSort(a: number[]): number[] {
  if (a.length === 0) return a;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < a.length; i++) {
    const v = a[i]; // first pass: the smallest and largest values @range
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  // counts[v - min]: how many times v appears.
  const counts = new Array<number>(max - min + 1).fill(0);
  for (let i = 0; i < a.length; i++) counts[a[i] - min]++; // second pass: count @count
  // Turn the counts into start positions: counts[v - min] becomes where the first v goes.
  let total = 0;
  for (let v = 0; v < counts.length; v++) {
    const c = counts[v];
    counts[v] = total;
    total += c;
  }
  // Third pass: place each value, in input order, so equal values keep their order (stable).
  const out = new Array<number>(a.length);
  for (let i = 0; i < a.length; i++) {
    const v = a[i]; // @compare
    out[counts[v - min]++] = v;
  }
  for (let i = 0; i < a.length; i++) a[i] = out[i]; // copy back @write
  return a; // @done
}`,
  },
  radix: {
    fn: 'radixSort',
    args: [[170, 45, 75, 90, 802, 24, 2, 66]],
    expected: [2, 24, 45, 66, 75, 90, 170, 802],
    source: `/** Sorts non-negative whole numbers digit by digit, from the last digit to the first. */
function radixSort(a: number[]): number[] {
  let max = 0;
  for (let i = 0; i < a.length; i++) max = Math.max(max, a[i]); // the largest value says how many digits @range
  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    // One stable counting sort on the digit worth exp: units, then tens, then hundreds…
    const digit = (v: number): number => Math.floor(v / exp) % 10;
    const counts = new Array<number>(10).fill(0);
    for (let i = 0; i < a.length; i++) counts[digit(a[i])]++; // @count
    let total = 0;
    for (let d = 0; d < 10; d++) {
      const c = counts[d];
      counts[d] = total; // where the first value with digit d goes
      total += c;
    }
    const out = new Array<number>(a.length);
    for (let i = 0; i < a.length; i++) {
      const v = a[i]; // @compare
      out[counts[digit(v)]++] = v;
    }
    for (let i = 0; i < a.length; i++) a[i] = out[i]; // @write
  }
  return a; // @done
}`,
  },
  bucket: {
    fn: 'bucketSort',
    args: [[29, 3, 17, 42, 8, 25]],
    expected: [3, 8, 17, 25, 29, 42],
    source: `/** Spreads whole numbers over buckets of equal width, sorts each bucket, then joins them in order. */
function bucketSort(a: number[], buckets = 5): number[] {
  if (a.length === 0) return a;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < a.length; i++) {
    const v = a[i]; // first pass: the range of the values @range
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  const span = max - min + 1;
  const bins: number[][] = Array.from({ length: buckets }, () => []);
  for (let i = 0; i < a.length; i++) {
    const v = a[i]; // @compare
    bins[Math.min(buckets - 1, Math.floor(((v - min) * buckets) / span))].push(v); // drop it in its bucket
  }
  let pos = 0;
  for (const bin of bins) {
    // Insertion sort inside the bucket. Buckets are small and live off the array, so this part is not drawn.
    for (let k = 1; k < bin.length; k++) {
      const x = bin[k];
      let j = k - 1;
      while (j >= 0 && bin[j] > x) {
        bin[j + 1] = bin[j];
        j--;
      }
      bin[j + 1] = x;
    }
    for (const v of bin) a[pos++] = v; // write the bucket back @write
  }
  return a; // @done
}`,
  },
  stack: {
    fn: 'Stack',
    args: [3],
    calls: {
      name: 'stack',
      steps: [['push', 4], ['push', 7], ['pop'], ['peek'], ['pop'], ['pop']],
    },
    expected: [true, true, 7, 4, 4, undefined],
    source: `/** Last in, first out: values are added and removed at the top only. */
class Stack {
  private values: number[] = [];

  constructor(private capacity: number) {}

  push(v: number): boolean {
    if (this.values.length >= this.capacity) return false; // full: overflow @tr_st_overflow
    this.values.push(v); // the new value is the top @tr_st_push
    return true;
  }

  pop(): number | undefined {
    if (this.values.length === 0) return undefined; // empty: underflow @tr_st_underflow
    return this.values.pop(); // the top value leaves first @tr_st_pop
  }

  peek(): number | undefined {
    return this.values[this.values.length - 1]; // read the top without removing it @tr_st_peek
  }
}`,
  },
  queue: {
    fn: 'CircularQueue',
    args: [2],
    calls: {
      name: 'queue',
      steps: [['enqueue', 4], ['enqueue', 7], ['enqueue', 9], ['dequeue'], ['enqueue', 9], ['dequeue']],
    },
    expected: [true, true, false, 4, true, 7],
    source: `/** First in, first out, in a fixed ring of slots: freed slots are reused, so nothing ever shifts. */
class CircularQueue {
  private slots: (number | null)[];
  private front = 0; // the slot of the next value out (FRONT)
  private count = 0;

  constructor(private capacity: number) {
    this.slots = new Array<number | null>(capacity).fill(null);
  }

  enqueue(v: number): boolean {
    if (this.count === this.capacity) return false; // every slot is taken: overflow @tr_q_overflow
    this.slots[(this.front + this.count) % this.capacity] = v; // the slot after the last value, wrapping round @tr_q_enqueue
    this.count++;
    return true;
  }

  dequeue(): number | undefined {
    if (this.count === 0) return undefined; // nothing to take: underflow @tr_q_underflow
    const v = this.slots[this.front]!; // the value at FRONT leaves @tr_q_dequeue
    this.slots[this.front] = null;
    this.front = (this.front + 1) % this.capacity; // FRONT moves on, wrapping round
    this.count--;
    return v;
  }
}`,
  },
  deque: {
    fn: 'Deque',
    args: [3],
    calls: {
      name: 'deque',
      steps: [['pushBack', 4], ['pushFront', 7], ['pushBack', 9], ['pushFront', 1], ['popBack'], ['popFront'], ['popFront']],
    },
    expected: [true, true, true, false, 9, 7, 4],
    source: `/** A queue open at both ends, in a fixed ring of slots. */
class Deque {
  private slots: (number | null)[];
  private front = 0; // the slot of the first value (FRONT)
  private count = 0;

  constructor(private capacity: number) {
    this.slots = new Array<number | null>(capacity).fill(null);
  }

  pushFront(v: number): boolean {
    if (this.count === this.capacity) return false; // no free slot @tr_dq_full
    this.front = (this.front - 1 + this.capacity) % this.capacity; // FRONT steps back, wrapping round
    this.slots[this.front] = v; // @tr_dq_push_front
    this.count++;
    return true;
  }

  pushBack(v: number): boolean {
    if (this.count === this.capacity) return false; // no free slot @tr_dq_full
    this.slots[(this.front + this.count) % this.capacity] = v; // the slot after BACK @tr_dq_push_back
    this.count++;
    return true;
  }

  popFront(): number | undefined {
    if (this.count === 0) return undefined; // nothing to take @tr_dq_empty
    const v = this.slots[this.front]!; // @tr_dq_pop_front
    this.slots[this.front] = null;
    this.front = (this.front + 1) % this.capacity; // FRONT moves forward
    this.count--;
    return v;
  }

  popBack(): number | undefined {
    if (this.count === 0) return undefined; // nothing to take @tr_dq_empty
    const back = (this.front + this.count - 1) % this.capacity; // BACK: the last value
    const v = this.slots[back]!; // @tr_dq_pop_back
    this.slots[back] = null;
    this.count--;
    return v;
  }
}`,
  },
  list: {
    fn: 'LinkedList',
    args: [],
    calls: {
      name: 'list',
      steps: [
        ['insertTail', 4],
        ['insertTail', 7],
        ['insertHead', 2],
        ['find', 7],
        ['delete', 4],
        ['find', 4],
      ],
    },
    expected: [undefined, undefined, undefined, 2, true, -1],
    source: `type ListNode = { value: number; next: ListNode | null };

/** A singly linked list: each node points at the next one, and the list only knows its first node (HEAD). */
class LinkedList {
  private head: ListNode | null = null;

  insertHead(v: number): void {
    this.head = { value: v, next: this.head }; // the new node points at the old head @tr_l_head
  }

  insertTail(v: number): void {
    const node: ListNode = { value: v, next: null };
    let last = this.head;
    while (last?.next) last = last.next; // walk to the last node, one link at a time @tr_l_walk
    if (last) last.next = node; // the last node now points at the new one @tr_l_tail
    else this.head = node; // an empty list: the new node is the head @tailEmpty
  }

  /** The position of the first node holding v, or -1. */
  find(v: number): number {
    let i = 0;
    for (let node = this.head; node; node = node.next) {
      if (node.value === v) return i; // @tr_l_compare @tr_l_found
      i++;
    }
    return -1; // @findMiss
  }

  /** Removes the first node holding v. */
  delete(v: number): boolean {
    let prev: ListNode | null = null;
    let node = this.head;
    while (node) {
      if (node.value === v) { // @tr_l_check
        if (prev) prev.next = node.next; // unlink: the node before now skips it @tr_l_unlink
        else this.head = node.next; // it was the head @unlinkHead
        return true;
      }
      prev = node;
      node = node.next;
    }
    return false; // no node holds v @tr_l_miss
  }
}`,
  },
  hash: {
    fn: 'ChainedHashTable',
    args: [4],
    calls: {
      name: 'table',
      steps: [
        ['set', 7],
        ['set', 11],
        ['set', 3],
        ['has', 11],
        ['delete', 7],
        ['has', 7],
      ],
    },
    expected: [undefined, undefined, undefined, true, true, false],
    source: `/** Each bucket holds a list (a chain) of the keys whose hash points at it, so collisions simply share. */
class ChainedHashTable {
  private buckets: number[][];
  private size = 0;

  constructor(capacity = 8) {
    this.buckets = Array.from({ length: capacity }, () => []);
  }

  private index(key: number): number {
    const m = this.buckets.length;
    return ((key % m) + m) % m; // key mod m, kept positive for negative keys
  }

  set(key: number): void {
    const chain = this.buckets[this.index(key)]; // @tr_h_hash
    if (chain.includes(key)) return; // already stored @tr_h_update
    chain.unshift(key); // new keys join the front of the chain, even after a collision @tr_h_collision @tr_h_insert
    this.size++;
    if (this.size / this.buckets.length > 0.75) this.grow(); // too full: chains get long, so double the buckets
  }

  has(key: number): boolean {
    const chain = this.buckets[this.index(key)]; // only this bucket can hold it @tr_h_look
    for (const k of chain) {
      if (k === key) return true; // @tr_h_compare @tr_h_found
    }
    return false; // @tr_h_miss
  }

  delete(key: number): boolean {
    const chain = this.buckets[this.index(key)]; // @delLook
    const at = chain.indexOf(key);
    if (at === -1) return false; // @tr_h_miss_del
    chain.splice(at, 1); // @tr_h_delete
    this.size--;
    return true;
  }

  private grow(): void {
    const old = this.buckets;
    this.buckets = Array.from({ length: old.length * 2 }, () => []); // @tr_h_grow
    // Every key moves to the bucket its hash points at now; each chain keeps its order.
    for (const chain of old) {
      for (const k of [...chain].reverse()) this.buckets[this.index(k)].unshift(k); // @tr_h_rehash
    }
  }
}`,
  },
  open: {
    fn: 'OpenHashTable',
    args: [8],
    calls: {
      name: 'table',
      steps: [
        ['set', 3],
        ['set', 11],
        ['delete', 3],
        ['has', 11],
        ['set', 19],
        ['has', 3],
      ],
    },
    expected: [undefined, undefined, true, true, undefined, false],
    source: `/** Keys live in the slots themselves. A taken slot sends a key to the next one (linear probing), and a
 * deleted key leaves a tombstone so that searches keep walking past it. */
class OpenHashTable {
  private slots: (number | null)[];
  private dead: boolean[]; // tombstones
  private count = 0;

  constructor(capacity = 8) {
    this.slots = new Array<number | null>(capacity).fill(null);
    this.dead = new Array<boolean>(capacity).fill(false);
  }

  private home(key: number): number {
    const m = this.slots.length;
    return ((key % m) + m) % m; // the slot the key tries first
  }

  set(key: number): void {
    const cap = this.slots.length;
    const h = this.home(key); // @tr_h_hash
    let firstDead = -1;
    for (let k = 0; k < cap; k++) {
      const i = (h + k) % cap;
      if (this.slots[i] === null) {
        // An empty slot: the key is not in the table. Use the first tombstone passed, if any, or this slot.
        const at = firstDead !== -1 ? firstDead : i;
        this.slots[at] = key; // @tr_o_place @tr_o_place_reuse
        this.dead[at] = false;
        this.count++;
        if (this.count * 2 > cap) this.grow(); // more than half full: probes get long, so double the table
        return;
      }
      if (this.dead[i]) {
        if (firstDead === -1) firstDead = i; // a tombstone: remember it and keep looking @tr_o_tomb
        continue;
      }
      if (this.slots[i] !== key) continue; // another key lives here: try the next slot @tr_o_collision
      return; // the key is already here @tr_o_update
    }
    if (firstDead !== -1) {
      this.slots[firstDead] = key; // no empty slot left, but a tombstone to reuse @tr_o_place_tomb
      this.dead[firstDead] = false;
      this.count++;
      return;
    }
    this.grow(); // every slot holds a key: grow, then try again
    this.set(key);
  }

  has(key: number): boolean {
    const cap = this.slots.length;
    const h = this.home(key); // @tr_o_start
    for (let k = 0; k < cap; k++) {
      const i = (h + k) % cap;
      if (this.slots[i] === null) break; // an empty slot: the key would have been placed here
      if (!this.dead[i] && this.slots[i] === key) return true; // else walk on past it @tr_o_found @tr_o_next @hasTomb
    }
    return false; // @tr_o_miss
  }

  delete(key: number): boolean {
    const cap = this.slots.length;
    const h = this.home(key);
    for (let k = 0; k < cap; k++) {
      const i = (h + k) % cap;
      if (this.slots[i] === null) break;
      if (this.dead[i] || this.slots[i] !== key) continue;
      this.dead[i] = true; // a tombstone, so searches still walk past this slot @tr_o_delete
      this.count--;
      return true;
    }
    return false; // @tr_o_miss_del
  }

  private grow(): void {
    const old = this.slots.filter((v, i) => v !== null && !this.dead[i]);
    this.slots = new Array<number | null>(this.slots.length * 2).fill(null); // @tr_o_grow
    this.dead = new Array<boolean>(this.slots.length).fill(false);
    this.count = 0;
    for (const key of old) {
      let i = this.home(key);
      while (this.slots[i] !== null) i = (i + 1) % this.slots.length;
      this.slots[i] = key; // every key moves to its new home @tr_o_rehash
      this.count++;
    }
  }
}`,
  },
  pq: {
    fn: 'MinHeap',
    args: [],
    calls: {
      name: 'heap',
      steps: [['insert', 5], ['insert', 2], ['insert', 8], ['peek'], ['extractMin'], ['extractMin']],
    },
    expected: [undefined, undefined, undefined, 2, 2, 5],
    source: `/** A min-heap in an array: every parent is at most its children, so the smallest value sits at index 0.
 * The children of index i are at 2i + 1 and 2i + 2. */
class MinHeap {
  private heap: number[] = [];

  insert(v: number): void {
    this.heap.push(v); // the new value starts at the end @tr_p_insert
    let i = this.heap.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.heap[parent] <= this.heap[i]) break; // its parent is not larger: it is in place @tr_p_parent
      this.swap(i, parent); // otherwise it climbs one level
      i = parent;
    }
  }

  peek(): number | undefined {
    return this.heap[0]; // the smallest value is at the root @tr_p_peek
  }

  extractMin(): number | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length === 0) return top; // it was the only value @tr_p_last
    this.heap[0] = last; // the last value moves to the root, then sinks @tr_p_extract
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let smallest = i;
      if (l < this.heap.length && this.heap[l] < this.heap[smallest]) smallest = l; // @tr_p_left
      if (r < this.heap.length && this.heap[r] < this.heap[smallest]) smallest = r; // @tr_p_right
      if (smallest === i) return top; // no child is smaller: the heap is whole again
      this.swap(i, smallest);
      i = smallest;
    }
  }

  private swap(a: number, b: number): void {
    [this.heap[a], this.heap[b]] = [this.heap[b], this.heap[a]]; // @tr_p_swap
  }
}`,
  },
  bst: {
    fn: 'BinarySearchTree',
    args: [],
    calls: {
      name: 'tree',
      steps: [['insert', 8], ['insert', 3], ['insert', 10], ['insert', 6], ['has', 6], ['delete', 3], ['inorder']],
    },
    expected: [true, true, true, true, true, true, [6, 8, 10]],
    source: `type TreeNode = { value: number; left: TreeNode | null; right: TreeNode | null };

/** At every node, smaller values sit on the left and larger on the right, so a search follows one path down. */
class BinarySearchTree {
  private root: TreeNode | null = null;

  insert(v: number): boolean {
    const node: TreeNode = { value: v, left: null, right: null };
    if (!this.root) {
      this.root = node; // the first value becomes the root @tr_b_root
      return true;
    }
    let cur = this.root;
    for (;;) {
      if (v === cur.value) return false; // already in the tree: no duplicates @tr_b_compare @tr_b_dup
      if (v < cur.value) {
        if (!cur.left) {
          cur.left = node; // a free place on the left @tr_b_left
          return true;
        }
        cur = cur.left;
      } else {
        if (!cur.right) {
          cur.right = node; // a free place on the right @tr_b_right
          return true;
        }
        cur = cur.right;
      }
    }
  }

  has(v: number): boolean {
    let cur = this.root;
    while (cur) {
      if (v === cur.value) return true; // @hasCompare @tr_b_found
      cur = v < cur.value ? cur.left : cur.right; // smaller: go left; larger: go right
    }
    return false; // fell off the tree: not there @tr_b_miss
  }

  delete(v: number): boolean {
    if (!this.has(v)) return false;
    this.root = this.remove(this.root, v); // @tr_b_delete
    return true;
  }

  private remove(n: TreeNode | null, v: number): TreeNode | null {
    if (!n) return null;
    if (v < n.value) {
      n.left = this.remove(n.left, v);
      return n;
    }
    if (v > n.value) {
      n.right = this.remove(n.right, v);
      return n;
    }
    if (!n.left) return n.right; // no left child: the right subtree takes its place
    if (!n.right) return n.left;
    // Two children: copy in the smallest value of the right subtree (the successor), then remove that one.
    let succ = n.right;
    while (succ.left) succ = succ.left; // @tr_b_succ
    n.value = succ.value;
    n.right = this.remove(n.right, succ.value);
    return n;
  }

  /** The values in order: left subtree, node, right subtree. */
  inorder(): number[] {
    const out: number[] = [];
    const walk = (n: TreeNode | null): void => {
      if (!n) return;
      walk(n.left);
      out.push(n.value); // @tr_b_visit
      walk(n.right);
    };
    walk(this.root);
    return out;
  }
}`,
  },
  avl: {
    fn: 'AvlTree',
    args: [],
    calls: {
      name: 'tree',
      steps: [
        ['insert', 1],
        ['insert', 2],
        ['insert', 3],
        ['has', 2],
        ['has', 5],
      ],
    },
    expected: [true, true, true, true, false],
    source: `type AvlNode = { value: number; left: AvlNode | null; right: AvlNode | null; height: number };

const height = (n: AvlNode | null): number => (n ? n.height : 0);

/** A search tree that stays balanced: at every node, the two sides differ in height by at most one. */
class AvlTree {
  private root: AvlNode | null = null;

  insert(v: number): boolean {
    let added = false;
    // Go down to an empty place, then rebalance every node on the way back up.
    const place = (n: AvlNode | null): AvlNode => {
      if (!n) {
        added = true;
        return { value: v, left: null, right: null, height: 1 }; // a new leaf @tr_avl_root @tr_avl_left @tr_avl_right
      }
      if (v === n.value) return n; // equal: already in the tree @tr_avl_compare @tr_avl_dup
      if (v < n.value) n.left = place(n.left);
      else n.right = place(n.right);
      return added ? this.rebalance(n) : n;
    };
    this.root = place(this.root);
    return added;
  }

  private rebalance(n: AvlNode): AvlNode {
    n.height = 1 + Math.max(height(n.left), height(n.right));
    const balance = height(n.left) - height(n.right); // @tr_avl_check
    if (balance > 1) {
      // Left-right case: the left child leans right, so straighten it first.
      if (height(n.left!.left) < height(n.left!.right)) n.left = this.rotateLeft(n.left!); // @leftRight
      return this.rotateRight(n); // @tr_avl_rotr
    }
    if (balance < -1) {
      if (height(n.right!.right) < height(n.right!.left)) n.right = this.rotateRight(n.right!); // @rightLeft
      return this.rotateLeft(n); // @tr_avl_rotl
    }
    return n;
  }

  /** The left child y rises and x becomes its right child; y's old right subtree moves under x. */
  private rotateRight(x: AvlNode): AvlNode {
    const y = x.left!;
    x.left = y.right;
    y.right = x;
    x.height = 1 + Math.max(height(x.left), height(x.right));
    y.height = 1 + Math.max(height(y.left), height(y.right));
    return y;
  }

  private rotateLeft(x: AvlNode): AvlNode {
    const y = x.right!;
    x.right = y.left;
    y.left = x;
    x.height = 1 + Math.max(height(x.left), height(x.right));
    y.height = 1 + Math.max(height(y.left), height(y.right));
    return y;
  }

  has(v: number): boolean {
    let cur = this.root;
    while (cur) {
      if (v === cur.value) return true; // @hasCompare @tr_avl_found
      cur = v < cur.value ? cur.left : cur.right; // smaller: go left; larger: go right
    }
    return false; // @tr_avl_miss
  }
}`,
  },
  recursion: {
    fn: 'fib',
    args: [6, null],
    expected: 8,
    source: `/** fib(n) by recursion; pass a Map as memo to remember each result once it is computed. */
function fib(n: number, memo: Map<number, number> | null): number { // a new call goes on the stack @tr_rc_call
  if (memo !== null && memo.has(n)) return memo.get(n)!; // already computed: reuse it @tr_rc_memo
  if (n < 2) return n; // base case: fib(0) = 0, fib(1) = 1 @tr_rc_base
  const v = fib(n - 1, memo) + fib(n - 2, memo); // two smaller calls; this one waits until both return
  if (memo !== null) memo.set(n, v); // @tr_rc_return_memo
  return v; // @tr_rc_return @tr_rc_done
}`,
  },
  bloom: {
    fn: 'BloomFilter',
    args: [16],
    calls: {
      name: 'filter',
      steps: [
        ['add', 12],
        ['add', 40],
        ['has', 12],
        ['has', 5],
      ],
    },
    expected: [undefined, undefined, true, false],
    source: `/** A set in m bits that may say yes wrongly, but never no wrongly. */
class BloomFilter {
  private bits: boolean[];

  constructor(private m: number) {
    this.bits = new Array<boolean>(m).fill(false);
  }

  // k = 3 hash functions, (a·x + b) mod m, each with its own a and b.
  private positions(x: number): number[] {
    return [[7, 3], [11, 5], [13, 1]].map(([a, b]) => (((a * x + b) % this.m) + this.m) % this.m);
  }

  add(x: number): void {
    for (const p of this.positions(x)) this.bits[p] = true; // @tr_bl_set @tr_bl_already
  }

  has(x: number): boolean {
    for (const p of this.positions(x)) {
      const on = this.bits[p]; // @tr_bl_on @tr_bl_off
      if (!on) return false; // a bit still 0: x was never added @tr_bl_no
    }
    return true; // every bit is 1: added, or a false positive @tr_bl_member @tr_bl_false
  }
}`,
  },
  fenwick: {
    fn: 'FenwickTree',
    args: [8],
    calls: {
      name: 'tree',
      steps: [
        ['add', 1, 5],
        ['add', 3, 2],
        ['add', 6, 4],
        ['prefix', 5],
        ['rangeSum', 3, 6],
      ],
    },
    expected: [undefined, undefined, undefined, 7, 6],
    source: `/** Prefix sums over positions 1..n that stay O(log n) while the values change. */
class FenwickTree {
  private tree: number[];

  constructor(private n: number) {
    this.tree = new Array<number>(n + 1).fill(0); // cell i sums i - low(i) + 1 .. i
  }

  add(i: number, delta: number): void {
    // Every cell whose block contains i: add the lowest set bit to move on.
    for (let j = i; j <= this.n; j += j & -j) this.tree[j] += delta; // @tr_fw_add
  }

  prefix(i: number): number {
    let s = 0;
    // Blocks that tile 1..i: clear the lowest set bit to move on.
    for (let j = i; j > 0; j -= j & -j) s += this.tree[j]; // @tr_fw_take
    return s; // @tr_fw_prefix
  }

  rangeSum(l: number, r: number): number {
    return this.prefix(r) - this.prefix(l - 1); // @tr_fw_range
  }
}`,
  },
  segment: {
    fn: 'SegmentTree',
    args: [[5, 2, 8, 6, 3, 7]],
    calls: {
      name: 'tree',
      steps: [
        ['min', 3, 6],
        ['set', 5, 9],
        ['min', 3, 6],
        ['min', 1, 6],
      ],
    },
    expected: [3, undefined, 6, 2],
    source: `/** Range minimum over positions 1..n, O(log n) per query and per change. */
class SegmentTree {
  private tree: number[];
  private n: number;

  constructor(values: number[]) {
    this.n = values.length;
    this.tree = new Array<number>(4 * Math.max(1, this.n)).fill(Infinity);
    if (this.n > 0) this.build(values, 1, 1, this.n);
  }

  // Node k covers lo..hi; its halves are nodes 2k and 2k + 1.
  private build(values: number[], k: number, lo: number, hi: number): void {
    if (lo === hi) {
      this.tree[k] = values[lo - 1];
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    this.build(values, 2 * k, lo, mid);
    this.build(values, 2 * k + 1, mid + 1, hi);
    this.tree[k] = Math.min(this.tree[2 * k], this.tree[2 * k + 1]); // @tr_sg_build
  }

  min(l: number, r: number): number {
    return this.n > 0 ? this.query(1, 1, this.n, l, r) : Infinity; // @tr_sg_answer
  }

  private query(k: number, lo: number, hi: number, l: number, r: number): number {
    if (hi < l || lo > r) return Infinity; // outside: skip @tr_sg_out
    if (l <= lo && hi <= r) return this.tree[k]; // inside: take it whole @tr_sg_in
    const mid = Math.floor((lo + hi) / 2); // partly inside: open both halves @tr_sg_split
    return Math.min(this.query(2 * k, lo, mid, l, r), this.query(2 * k + 1, mid + 1, hi, l, r));
  }

  set(i: number, v: number): void {
    if (i >= 1 && i <= this.n) this.update(1, 1, this.n, i, v);
  }

  private update(k: number, lo: number, hi: number, i: number, v: number): void {
    if (lo === hi) {
      this.tree[k] = v; // @tr_sg_set
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    if (i <= mid) this.update(2 * k, lo, mid, i, v);
    else this.update(2 * k + 1, mid + 1, hi, i, v);
    this.tree[k] = Math.min(this.tree[2 * k], this.tree[2 * k + 1]); // @tr_sg_up
  }
}`,
  },
  uf: {
    fn: 'UnionFind',
    args: [4],
    calls: {
      name: 'sets',
      steps: [
        ['union', 0, 1],
        ['union', 2, 3],
        ['connected', 1, 2],
        ['union', 1, 3],
        ['connected', 0, 3],
        ['find', 3],
      ],
    },
    expected: [true, true, false, true, true, 0],
    source: `/** Disjoint sets of the nodes 0..n-1, each a tree of parent links named by its root. */
class UnionFind {
  private parent: number[];
  private size: number[];

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i); // each node alone, its own root
    this.size = new Array<number>(n).fill(1);
  }

  find(x: number): number {
    let r = x;
    while (this.parent[r] !== r) r = this.parent[r]; // climb to the root @tr_uf_find @tr_uf_root
    while (this.parent[x] !== r) {
      const next = this.parent[x];
      this.parent[x] = r; // path compression: point straight at the root @tr_uf_compress
      x = next;
    }
    return r;
  }

  union(a: number, b: number): boolean {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false; // already one set @tr_uf_same
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra; // the smaller tree hangs under the larger @tr_uf_union
    this.size[ra] += this.size[rb];
    return true;
  }

  connected(a: number, b: number): boolean {
    return this.find(a) === this.find(b); // @tr_uf_yes @tr_uf_no
  }
}`,
  },
  trie: {
    fn: 'Trie',
    args: [],
    calls: {
      name: 'trie',
      steps: [
        ['insert', 'CART'],
        ['insert', 'CAT'],
        ['has', 'CAR'],
        ['startsWith', 'CAR'],
        ['insert', 'CAR'],
        ['has', 'CAR'],
      ],
    },
    expected: [true, true, false, true, true, true],
    source: `type TrieNode = { kids: Map<string, TrieNode>; end: boolean };

/** Each node is one letter, a word is a path from the root, and \`end\` marks the nodes where a word stops. */
class Trie {
  private root: TrieNode = { kids: new Map(), end: false };

  insert(word: string): boolean {
    let n = this.root;
    for (const c of word) {
      let next = n.kids.get(c); // follow the letter if it is there @tr_t_walk
      if (!next) {
        next = { kids: new Map(), end: false };
        n.kids.set(c, next); // otherwise add a node for it @tr_t_add
      }
      n = next;
    }
    if (n.end) return false; // already a word @tr_t_dup
    n.end = true; // the word ends at this node @tr_t_mark
    return true;
  }

  /** The node reached by following the letters of s, or null when one is missing. */
  private follow(s: string): TrieNode | null {
    let n = this.root;
    for (const c of s) {
      const next = n.kids.get(c);
      if (!next) return null; // @tr_t_miss
      n = next; // @tr_t_follow
    }
    return n;
  }

  has(word: string): boolean {
    const n = this.follow(word);
    return n !== null && n.end; // a word only if its last node is marked @tr_t_found @tr_t_only_prefix
  }

  startsWith(prefix: string): boolean {
    return this.follow(prefix) !== null; // @tr_t_prefix
  }
}`,
  },
  fib: {
    fn: 'fib',
    args: [10],
    expected: 55,
    source: `/** The n-th Fibonacci number, built bottom-up so each value is computed once. */
function fib(n: number): number {
  const t = new Array<number>(n + 1).fill(0);
  t[1] = 1; // F(0) = 0 and F(1) = 1 @tr_dp_fib_base
  for (let i = 2; i <= n; i++) {
    t[i] = t[i - 1] + t[i - 2]; // @tr_dp_fib_fill
  }
  return t[n]; // @tr_dp_fib_done
}`,
  },
  coins: {
    fn: 'coinChange',
    args: [[1, 3, 4], 6],
    expected: [3, 3],
    source: `/** The fewest coins (from the smallest-first list coins) that make amount, or [] if none can. */
function coinChange(coins: number[], amount: number): number[] {
  const best = new Array<number>(amount + 1).fill(Infinity); // best[a]: fewest coins for a
  const last = new Array<number>(amount + 1).fill(0); // the coin that got best[a]
  best[0] = 0; // @tr_dp_cc_base
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && best[a - c] + 1 < best[a]) {
        best[a] = best[a - c] + 1; // a coin c after the best for a - c @tr_dp_cc_fill @tr_dp_cc_none
        last[a] = c;
      }
    }
  }
  if (best[amount] === Infinity) return []; // @tr_dp_cc_impossible
  const used: number[] = [];
  for (let a = amount; a > 0; a -= last[a]) used.push(last[a]); // @tr_dp_cc_take
  return used; // @tr_dp_cc_done
}`,
  },
  kadane: {
    fn: 'maxSubarray',
    args: [[2, -3, 4, -1, 2, 1, -5, 3]],
    expected: [4, -1, 2, 1],
    source: `/** The run of consecutive values with the largest sum (at least one value). */
function maxSubarray(a: number[]): number[] {
  const best = new Array<number>(a.length); // best[i]: the largest sum of a run ending at a[i]
  const from = new Array<number>(a.length); // where that run starts
  for (let i = 0; i < a.length; i++) {
    if (i > 0 && best[i - 1] > 0) {
      best[i] = best[i - 1] + a[i]; // the run before helps: extend it @tr_dp_ka_extend
      from[i] = from[i - 1];
    } else {
      best[i] = a[i]; // nothing before, or it would drag a[i] down @tr_dp_ka_restart @tr_dp_ka_first
      from[i] = i;
    }
  }
  let end = 0;
  for (let i = 1; i < a.length; i++) if (best[i] > best[end]) end = i;
  const run = a.slice(from[end], end + 1); // @tr_dp_ka_take
  return run; // @tr_dp_ka_done
}`,
  },
  lis: {
    fn: 'longestIncreasing',
    args: [[3, 10, 2, 1, 20, 4, 6, 25]],
    expected: [3, 10, 20, 25],
    source: `/** A longest strictly increasing subsequence of a (values kept in order, gaps allowed). */
function longestIncreasing(a: number[]): number[] {
  const len = new Array<number>(a.length).fill(1); // len[i]: the longest run ending with a[i]
  const prev = new Array<number>(a.length).fill(-1); // the index that run extends
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < i; j++) {
      if (a[j] < a[i] && len[j] + 1 > len[i]) {
        len[i] = len[j] + 1; // a[i] extends the run ending with a[j] @tr_dp_lis_fill @tr_dp_lis_alone
        prev[i] = j;
      }
    }
  }
  let end = 0;
  for (let i = 1; i < a.length; i++) if (len[i] > len[end]) end = i;
  const out: number[] = [];
  for (let i = end; i >= 0; i = prev[i]) out.unshift(a[i]); // @tr_dp_lis_take
  return out; // @tr_dp_lis_done
}`,
  },
  lcs: {
    fn: 'lcs',
    args: ['KITTEN', 'SITTING'],
    expected: 'ITTN',
    source: `/** The longest common subsequence of a and b. */
function lcs(a: string, b: string): string {
  // t[i][j]: its length for the first i letters of a and the first j of b.
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0)); // @tr_dp_lcs_base
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) t[i][j] = t[i - 1][j - 1] + 1; // @tr_dp_lcs_match
      else t[i][j] = Math.max(t[i - 1][j], t[i][j - 1]); // @tr_dp_lcs_skip
    }
  }
  // Walk back from the corner to rebuild the letters themselves.
  let s = '';
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      s = a[i - 1] + s; // a shared letter: it is in the answer @tr_dp_lcs_take
      i--;
      j--;
    } else if (t[i - 1][j] >= t[i][j - 1]) i--; // the value came from above @tr_dp_lcs_up
    else j--; // or from the left @tr_dp_lcs_left
  }
  return s; // @tr_dp_lcs_done @tr_dp_lcs_none
}`,
  },
  edit: {
    fn: 'editDistance',
    args: ['KITTEN', 'SITTING'],
    expected: ['replace K with S', 'replace E with I', 'insert G'],
    source: `/** The fewest one-letter edits that turn a into b; their number is the edit distance. */
function editDistance(a: string, b: string): string[] {
  // t[i][j]: fewest edits from the first i letters of a to the first j of b.
  const t = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)), // @tr_dp_ed_base
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) t[i][j] = t[i - 1][j - 1]; // @tr_dp_ed_same
      else t[i][j] = 1 + Math.min(t[i - 1][j - 1], t[i - 1][j], t[i][j - 1]); // @tr_dp_ed_diff
    }
  }
  // Walk back from the corner to list the edits, last letters first.
  const edits: string[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    const diagonal = i > 0 && j > 0 ? t[i - 1][j - 1] : Infinity;
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && t[i][j] === diagonal) {
      i--; // the same letter: nothing to do @tr_dp_ed_keep
      j--;
    } else if (t[i][j] === diagonal + 1) {
      edits.unshift(\`replace \${a[i - 1]} with \${b[j - 1]}\`); // @tr_dp_ed_replace
      i--;
      j--;
    } else if (i > 0 && t[i][j] === t[i - 1][j] + 1) {
      edits.unshift(\`delete \${a[i - 1]}\`); // @tr_dp_ed_delete
      i--;
    } else {
      edits.unshift(\`insert \${b[j - 1]}\`); // @tr_dp_ed_insert
      j--;
    }
  }
  return edits; // @tr_dp_ed_done
}`,
  },
  knapsack: {
    fn: 'knapsack',
    args: [
      [
        { w: 3, v: 6 },
        { w: 4, v: 8 },
        { w: 1, v: 8 },
        { w: 4, v: 6 },
      ],
      8,
    ],
    expected: [1, 2, 3],
    source: `/** Which items (numbered from 1) to take for the best value within capacity. */
function knapsack(items: { w: number; v: number }[], capacity: number): number[] {
  // t[i][c]: the best value using the first i items with room c.
  const t = Array.from({ length: items.length + 1 }, () => new Array<number>(capacity + 1).fill(0)); // @tr_dp_ks_base
  for (let i = 1; i <= items.length; i++) {
    const { w, v } = items[i - 1];
    for (let c = 1; c <= capacity; c++) {
      if (w > c) t[i][c] = t[i - 1][c]; // it does not fit @tr_dp_ks_nofit
      else t[i][c] = Math.max(t[i - 1][c], t[i - 1][c - w] + v); // leave it or take it @tr_dp_ks_best
    }
  }
  // Walk back up: a value that differs from the row above means item i was taken.
  const chosen: number[] = [];
  let c = capacity;
  for (let i = items.length; i > 0; i--) {
    if (t[i][c] === t[i - 1][c]) continue; // the same as without item i: it stays out @tr_dp_ks_skip
    chosen.unshift(i); // @tr_dp_ks_take
    c -= items[i - 1].w; // its weight leaves less room for the rest
  }
  return chosen; // @tr_dp_ks_done @tr_dp_ks_empty
}`,
  },
  floyd: {
    fn: 'floydWarshall',
    args: [
      3,
      [
        { u: 0, v: 1, w: 4 },
        { u: 1, v: 2, w: -2 },
        { u: 0, v: 2, w: 5 },
      ],
    ],
    expected: [
      [0, 4, 2],
      [Infinity, 0, -2],
      [Infinity, Infinity, 0],
    ],
    source: `/** d[i][j]: the cheapest cost from node i to node j, for every pair at once. */
function floydWarshall(n: number, edges: { u: number; v: number; w: number }[]): number[][] {
  const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const e of edges) d[e.u][e.v] = Math.min(d[e.u][e.v], e.w); // the direct edges @tr_dp_fw_base
  for (let k = 0; k < n; k++) {
    // From now on, a path may also go through node k. @tr_dp_fw_via
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]; // @tr_dp_fw_better
      }
    }
  }
  return d; // @tr_dp_fw_done
}`,
  },
  queens: {
    fn: 'queens',
    args: [4],
    expected: [1, 3, 0, 2],
    source: `/** The first way to place n queens, as one column per row, or null if there is none. */
function queens(n: number): number[] | null {
  const cols: number[] = []; // cols[r]: the column of the queen in row r
  const safe = (r: number, c: number): boolean =>
    cols.every((qc, q) => qc !== c && Math.abs(qc - c) !== r - q); // no shared column or diagonal
  let r = 0;
  let c = 0;
  while (r >= 0 && r < n) {
    if (c >= n) {
      // No safe column left in this row: take back the queen above and move it right.
      r--; // @back
      if (r >= 0) c = cols.pop()! + 1;
      continue;
    }
    if (!safe(r, c)) { // @try @conflict
      c++;
      continue;
    }
    cols.push(c); // @place
    r++;
    c = 0;
  }
  return r === n ? cols : null; // @solved @none
}`,
  },
  kmp: {
    fn: 'kmp',
    args: ['ABABDABACDABABCABAB', 'ABABCABAB'],
    expected: [10],
    source: `/** Every start position of pattern in text, by Knuth–Morris–Pratt. */
function kmp(text: string, pattern: string): number[] {
  // lps[i]: the longest proper prefix of pattern[0..i] that is also a suffix of it.
  const lps = new Array<number>(pattern.length).fill(0); // lps[0] is always 0 @tr_kmp_first
  let len = 0; // the length of the prefix that matches so far
  let i = 1;
  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      len++;
      lps[i] = len; // the prefix grows by one letter @tr_kmp_extend
      i++;
    } else if (len > 0) {
      len = lps[len - 1]; // try the next shorter prefix @tr_kmp_fallback
    } else {
      lps[i] = 0; // no prefix fits @tr_kmp_zero
      i++;
    }
  }
  const found: number[] = [];
  let t = 0; // t walks the text and never moves back
  let j = 0; // j letters of the pattern match so far
  while (t < text.length) { // @tr_kmp_search
    if (text[t] === pattern[j]) { // @tr_kmp_match
      t++;
      j++;
      if (j === pattern.length) { // @tr_kmp_found
        found.push(t - j);
        j = lps[j - 1];
      }
    } else if (j > 0) j = lps[j - 1]; // slide the pattern @tr_kmp_slide
    else t++; // @tr_kmp_step
  }
  return found; // @tr_kmp_done
}`,
  },
  bfs: {
    fn: 'bfs',
    args: [['111', '111', '111']],
    expected: [0, 1, 2, 5, 8],
    source: `/** Cells are numbered row by row and '#' is a wall. A path with the fewest steps from the first cell to the
 * last, or [] when there is none. */
function bfs(rows: string[]): number[] {
  const w = rows[0].length;
  const n = w * rows.length;
  const goal = n - 1;
  const open = (c: number): boolean => rows[Math.floor(c / w)][c % w] !== '#';
  // The open neighbours of a cell: left, right, up, down.
  const next = (c: number): number[] =>
    [c % w > 0 ? c - 1 : -1, c % w < w - 1 ? c + 1 : -1, c - w, c + w].filter((u) => u >= 0 && u < n && open(u));
  const parent = new Array<number>(n).fill(-1);
  const reached = new Array<boolean>(n).fill(false);
  const queue = [0]; // first in, first out
  reached[0] = true;
  while (queue.length > 0) {
    const v = queue.shift()!; // the cell reached earliest @visit
    if (v === goal) {
      const path = [goal]; // walk back along the parents @found
      while (path[0] !== 0) path.unshift(parent[path[0]]);
      return path;
    }
    for (const u of next(v)) {
      if (reached[u]) continue;
      reached[u] = true; // each cell joins the queue once
      parent[u] = v;
      queue.push(u);
    }
  }
  return []; // the queue ran dry: the goal cannot be reached @none
}`,
  },
  dfs: {
    fn: 'dfs',
    args: [['111', '111', '111']],
    expected: [0, 3, 6, 7, 8],
    source: `/** Cells are numbered row by row and '#' is a wall. Some path from the first cell to the last (not the
 * shortest), or [] when there is none. */
function dfs(rows: string[]): number[] {
  const w = rows[0].length;
  const n = w * rows.length;
  const goal = n - 1;
  const open = (c: number): boolean => rows[Math.floor(c / w)][c % w] !== '#';
  // The open neighbours of a cell: left, right, up, down.
  const next = (c: number): number[] =>
    [c % w > 0 ? c - 1 : -1, c % w < w - 1 ? c + 1 : -1, c - w, c + w].filter((u) => u >= 0 && u < n && open(u));
  const parent = new Array<number>(n).fill(-1);
  const reached = new Array<boolean>(n).fill(false);
  const stack = [0]; // last in, first out: always go deeper first
  reached[0] = true;
  while (stack.length > 0) {
    const v = stack.pop()!; // the cell reached most recently @visit
    if (v === goal) {
      const path = [goal]; // walk back along the parents @found
      while (path[0] !== 0) path.unshift(parent[path[0]]);
      return path;
    }
    for (const u of next(v)) {
      if (reached[u]) continue;
      reached[u] = true; // this version marks a cell when it is pushed, so it is pushed once
      parent[u] = v;
      stack.push(u);
    }
  }
  return []; // @none
}`,
  },
  dijkstra: {
    fn: 'dijkstra',
    args: [['121', '191', '511']],
    expected: [0, 1, 2, 5, 8],
    source: `/** Each digit is the cost of entering that cell and '#' is a wall. A cheapest path from the first cell to the
 * last, or [] when there is none. */
function dijkstra(rows: string[]): number[] {
  const w = rows[0].length;
  const n = w * rows.length;
  const goal = n - 1;
  const open = (c: number): boolean => rows[Math.floor(c / w)][c % w] !== '#';
  // The open neighbours of a cell: left, right, up, down.
  const next = (c: number): number[] =>
    [c % w > 0 ? c - 1 : -1, c % w < w - 1 ? c + 1 : -1, c - w, c + w].filter((u) => u >= 0 && u < n && open(u));
  const cost = (c: number): number => Number(rows[Math.floor(c / w)][c % w]);
  const parent = new Array<number>(n).fill(-1);
  const dist = new Array<number>(n).fill(Infinity); // the cheapest known cost to reach each cell
  const done = new Array<boolean>(n).fill(false);
  const frontier = [0];
  dist[0] = 0; // the start is free
  while (frontier.length > 0) {
    // Take the frontier cell with the smallest known cost; on a tie, the one that joined first.
    let best = 0;
    for (let i = 1; i < frontier.length; i++) if (dist[frontier[i]] < dist[frontier[best]]) best = i;
    const v = frontier.splice(best, 1)[0]; // its cost is now final @visit
    done[v] = true;
    if (v === goal) {
      const path = [goal]; // walk back along the parents @found
      while (path[0] !== 0) path.unshift(parent[path[0]]);
      return path;
    }
    for (const u of next(v)) {
      if (done[u]) continue;
      const through = dist[v] + cost(u);
      if (through >= dist[u]) continue; // no cheaper this way
      dist[u] = through;
      parent[u] = v;
      if (!frontier.includes(u)) frontier.push(u);
    }
  }
  return []; // @none
}`,
  },
  astar: {
    fn: 'astar',
    args: [['121', '191', '511']],
    expected: [0, 1, 2, 5, 8],
    source: `/** Each digit is the cost of entering that cell and '#' is a wall. A cheapest path from the first cell to the
 * last, or [] when there is none, found by A*. */
function astar(rows: string[]): number[] {
  const w = rows[0].length;
  const n = w * rows.length;
  const goal = n - 1;
  const open = (c: number): boolean => rows[Math.floor(c / w)][c % w] !== '#';
  // The open neighbours of a cell: left, right, up, down.
  const next = (c: number): number[] =>
    [c % w > 0 ? c - 1 : -1, c % w < w - 1 ? c + 1 : -1, c - w, c + w].filter((u) => u >= 0 && u < n && open(u));
  const cost = (c: number): number => Number(rows[Math.floor(c / w)][c % w]);
  // The estimate of what is left: steps to the goal ignoring walls. Every cell costs at least 1, so it never
  // overestimates, and the first path to reach the goal is still a cheapest one.
  const guess = (c: number): number => Math.abs((c % w) - (goal % w)) + Math.abs(Math.floor(c / w) - Math.floor(goal / w));
  const parent = new Array<number>(n).fill(-1);
  const dist = new Array<number>(n).fill(Infinity); // the cheapest known cost to reach each cell
  const done = new Array<boolean>(n).fill(false);
  const frontier = [0];
  dist[0] = 0; // the start is free
  while (frontier.length > 0) {
    // Take the frontier cell with the smallest cost so far plus estimate; on a tie, the one that joined first.
    const f = (c: number): number => dist[c] + guess(c);
    let best = 0;
    for (let i = 1; i < frontier.length; i++) if (f(frontier[i]) < f(frontier[best])) best = i;
    const v = frontier.splice(best, 1)[0]; // the cheapest path to it is known @visit
    done[v] = true;
    if (v === goal) {
      const path = [goal]; // walk back along the parents @found
      while (path[0] !== 0) path.unshift(parent[path[0]]);
      return path;
    }
    for (const u of next(v)) {
      if (done[u]) continue;
      const through = dist[v] + cost(u);
      if (through >= dist[u]) continue; // no cheaper this way
      dist[u] = through;
      parent[u] = v;
      if (!frontier.includes(u)) frontier.push(u);
    }
  }
  return []; // @none
}`,
  },
  topo: {
    fn: 'topoSort',
    args: [4, sampleEdges.map(({ u, v }) => ({ u, v }))],
    expected: [0, 1, 2, 3],
    source: `/** An order of nodes 0..n-1 where every edge u → v has u first (Kahn). */
function topoSort(n: number, edges: { u: number; v: number }[]): number[] {
  const indeg = new Array<number>(n).fill(0);
  for (const e of edges) indeg[e.v]++; // arrows coming into each node
  const ready = indeg.flatMap((d, i) => (d === 0 ? [i] : []));
  const order: number[] = [];
  while (ready.length) {
    ready.sort((a, b) => a - b); // ties go to the earlier name
    const u = ready.shift()!;
    order.push(u); // @tr_topo_take
    for (const e of edges) {
      if (e.u !== u) continue;
      indeg[e.v]--; // @tr_topo_edge
      if (indeg[e.v] === 0) ready.push(e.v); // @tr_topo_ready
    }
  }
  return order; // @tr_topo_done
}`,
  },
  cycle: {
    fn: 'findCycle',
    args: [
      4,
      [
        { u: 0, v: 1 },
        { u: 1, v: 2 },
        { u: 2, v: 3 },
        { u: 3, v: 1 },
      ],
    ],
    expected: [1, 2, 3],
    source: `/** A loop of arrows among nodes 0..n-1, as the nodes along it, or [] when there is none. */
function findCycle(n: number, edges: { u: number; v: number }[]): number[] {
  const state = new Array<number>(n).fill(0); // 0 new, 1 on the current path, 2 finished
  const path: number[] = [];
  const visit = (u: number): number[] | null => {
    state[u] = 1;
    path.push(u); // @tr_cy_enter
    for (const e of edges) {
      if (e.u !== u) continue;
      if (state[e.v] === 2) continue; // finished: no loop through it @tr_cy_finished
      if (state[e.v] === 1) return path.slice(path.indexOf(e.v)); // back into the path @tr_cy_found
      const found = visit(e.v); // a new node: go deeper @tr_cy_tree
      if (found) return found;
    }
    state[u] = 2;
    path.pop(); // @tr_cy_leave
    return null;
  };
  for (let s = 0; s < n; s++) {
    if (state[s] !== 0) continue;
    const found = visit(s);
    if (found) return found;
  }
  return []; // @tr_cy_none
}`,
  },
  scc: {
    fn: 'kosaraju',
    args: [
      4,
      [
        { u: 0, v: 1 },
        { u: 1, v: 0 },
        { u: 1, v: 2 },
        { u: 2, v: 3 },
        { u: 3, v: 2 },
      ],
    ],
    expected: [0, 0, 1, 1],
    source: `/** The strongly connected component of each node 0..n-1, numbered in the order they are found (Kosaraju). */
function kosaraju(n: number, edges: { u: number; v: number }[]): number[] {
  // Pass 1: depth-first along the arrows; a node goes on the list when it is finished.
  const seen = new Array<boolean>(n).fill(false);
  const finished: number[] = [];
  const visit = (u: number): void => {
    seen[u] = true; // @tr_scc_enter
    for (const e of edges) {
      if (e.u === u && !seen[e.v]) visit(e.v); // @tr_scc_go
    }
    finished.push(u); // @tr_scc_finish
  };
  for (let s = 0; s < n; s++) if (!seen[s]) visit(s);
  // Pass 2: from the last finished, walk the arrows backwards; free nodes reached join the component.
  const comp = new Array<number>(n).fill(-1);
  const gather = (u: number, c: number): void => {
    comp[u] = c;
    for (const e of edges) {
      if (e.v === u && comp[e.u] === -1) gather(e.u, c); // @tr_scc_back
    }
  };
  let count = 0; // @tr_scc_pass2
  for (const s of finished.reverse()) {
    if (comp[s] !== -1) continue;
    gather(s, count); // a new component starts here @tr_scc_root
    count++; // @tr_scc_comp
  }
  return comp; // @tr_scc_done
}`,
  },
  flow: {
    fn: 'maxFlow',
    args: [
      4,
      [
        { u: 0, v: 1, w: 3 },
        { u: 0, v: 2, w: 2 },
        { u: 1, v: 2, w: 5 },
        { u: 1, v: 3, w: 2 },
        { u: 2, v: 3, w: 3 },
      ],
    ],
    expected: 5,
    source: `/** The most that can flow from node 0 to node n - 1, each edge carrying at most w (Edmonds-Karp). */
function maxFlow(n: number, edges: { u: number; v: number; w: number }[]): number {
  const flow = edges.map(() => 0);
  let total = 0;
  for (;;) {
    // Breadth-first search for the shortest path with room: forwards where flow < w, backwards where flow > 0.
    const via: [number, number][] = new Array(n).fill([-1, 1]);
    const seen = new Array<boolean>(n).fill(false);
    seen[0] = true;
    const queue = [0];
    while (queue.length) {
      const x = queue.shift()!;
      edges.forEach((e, k) => {
        if (e.u === x && !seen[e.v] && flow[k] < e.w) {
          seen[e.v] = true;
          via[e.v] = [k, 1];
          queue.push(e.v);
        } else if (e.v === x && !seen[e.u] && flow[k] > 0) {
          seen[e.u] = true;
          via[e.u] = [k, -1];
          queue.push(e.u);
        }
      });
    }
    if (!seen[n - 1]) return total; // no path has room: this is the maximum @tr_mf_done
    // Walk back from the sink to find the tightest edge, then push that much along the path.
    let b = Infinity; // @tr_mf_path @tr_mf_path_back
    for (let x = n - 1; x !== 0; ) {
      const [k, dir] = via[x];
      b = Math.min(b, dir === 1 ? edges[k].w - flow[k] : flow[k]);
      x = dir === 1 ? edges[k].u : edges[k].v;
    }
    for (let x = n - 1; x !== 0; ) {
      const [k, dir] = via[x];
      flow[k] += dir * b;
      x = dir === 1 ? edges[k].u : edges[k].v;
    }
    total += b; // @tr_mf_push
  }
}`,
  },
  kruskal: {
    fn: 'kruskal',
    args: [4, sampleEdges],
    expected: [
      { u: 1, v: 2, w: 1 },
      { u: 0, v: 2, w: 2 },
      { u: 2, v: 3, w: 4 },
    ],
    source: `type Edge = { u: number; v: number; w: number };

/** The edges of a minimum spanning tree of nodes 0..n-1 (Kruskal, with union-find). */
function kruskal(n: number, edges: Edge[]): Edge[] {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x]))); // path compression
  const tree: Edge[] = [];
  for (const e of [...edges].sort((a, b) => a.w - b.w)) {
    if (tree.length === n - 1) break;
    const a = find(e.u);
    const b = find(e.v);
    if (a === b) continue; // same group: it would close a loop @tr_kr_skip
    parent[a] = b; // join the two groups @tr_kr_keep
    tree.push(e);
  }
  return tree; // @tr_mst_done
}`,
  },
  prim: {
    fn: 'prim',
    args: [4, sampleEdges],
    expected: [
      { u: 0, v: 2, w: 2 },
      { u: 1, v: 2, w: 1 },
      { u: 2, v: 3, w: 4 },
    ],
    source: `type Edge = { u: number; v: number; w: number };

/** The edges of a minimum spanning tree, grown from node 0 (Prim). */
function prim(n: number, edges: Edge[]): Edge[] {
  const key = new Array<number>(n).fill(Infinity); // the cheapest known edge into each node
  const via = new Array<Edge | null>(n).fill(null);
  const inTree = new Array<boolean>(n).fill(false);
  const tree: Edge[] = [];
  key[0] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1; // the cheapest node not yet in the tree
    for (let i = 0; i < n; i++) if (!inTree[i] && key[i] < Infinity && (u < 0 || key[i] < key[u])) u = i;
    if (u < 0) break;
    inTree[u] = true; // @tr_pr_first
    if (via[u]) tree.push(via[u]!); // @tr_pr_take
    for (const e of edges) {
      if (e.u !== u && e.v !== u) continue;
      const x = e.u === u ? e.v : e.u;
      if (inTree[x] || e.w >= key[x]) continue;
      key[x] = e.w; // a cheaper way to reach x @tr_pr_update
      via[x] = e;
    }
  }
  return tree; // @tr_mst_done
}`,
  },
  growth: {
    fn: 'countLoops',
    args: [8],
    expected: { n: 8, linear: 8, quadratic: 64, logarithmic: 3 },
    source: `/** How many times the body of three loop shapes runs for a given n. */
function countLoops(n: number) {
  let linear = 0;
  for (let i = 0; i < n; i++) linear++; // one pass over n @tr_cx_lin
  let quadratic = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) quadratic++; // n passes of n @tr_cx_quad
  let logarithmic = 0;
  for (let k = n; k > 1; k = Math.floor(k / 2)) logarithmic++; // halve until 1 @tr_cx_log
  return { n, linear, quadratic, logarithmic }; // @tr_cx_done
}`,
  },
  activity: {
    fn: 'selectActivities',
    args: [
      [
        { start: 1, end: 4 },
        { start: 3, end: 5 },
        { start: 0, end: 6 },
        { start: 5, end: 7 },
        { start: 8, end: 9 },
      ],
    ],
    expected: [
      { start: 1, end: 4 },
      { start: 5, end: 7 },
      { start: 8, end: 9 },
    ],
    source: `type Activity = { start: number; end: number };

/** As many activities as possible with no two overlapping (greedy: earliest finish first). */
function selectActivities(acts: Activity[]): Activity[] {
  const byEnd = [...acts].sort((a, b) => a.end - b.end); // @tr_as_sort
  const chosen: Activity[] = [];
  let free = -Infinity; // when the last chosen activity ends
  for (const a of byEnd) { // the next to finish @tr_as_look
    if (a.start < free) continue; // overlaps the last one chosen @tr_as_skip
    chosen.push(a); // @tr_as_keep
    free = a.end;
  }
  return chosen; // @tr_as_done
}`,
  },
  huffman: {
    fn: 'huffmanCodes',
    args: ['ABRACADABRA'],
    expected: { A: '0', C: '100', D: '101', B: '110', R: '111' },
    source: `type Node = { w: number; ch?: string; left?: Node; right?: Node };

/** A code of 0s and 1s for each letter, shorter for frequent letters, none the start of another (Huffman). */
function huffmanCodes(text: string): Record<string, string> {
  const count = new Map<string, number>();
  for (const c of text) count.set(c, (count.get(c) ?? 0) + 1);
  let forest: Node[] = [...count].map(([ch, w]) => ({ w, ch })); // one tree per letter @tr_hf_start
  while (forest.length > 1) {
    forest.sort((a, b) => a.w - b.w); // ties keep their order
    const [a, b] = forest; // the two lightest @tr_hf_pick
    forest = [...forest.slice(2), { w: a.w + b.w, left: a, right: b }]; // join them @tr_hf_merge
  }
  const codes: Record<string, string> = {};
  const walk = (n: Node, path: string): void => {
    if (n.ch !== undefined) codes[n.ch] = path || '0'; // @tr_hf_codes
    if (n.left) walk(n.left, path + '0');
    if (n.right) walk(n.right, path + '1');
  };
  walk(forest[0], '');
  return codes; // @tr_hf_done
}`,
  },
  bellman: {
    fn: 'bellmanFord',
    args: [
      4,
      [
        { u: 0, v: 1, w: 4 },
        { u: 0, v: 2, w: 2 },
        { u: 1, v: 3, w: -3 },
        { u: 2, v: 3, w: 2 },
      ],
    ],
    expected: [0, 4, 2, 1],
    source: `type Edge = { u: number; v: number; w: number };

/** The cheapest cost from node 0 to each node; weights may be negative. Null when a negative loop exists. */
function bellmanFord(n: number, edges: Edge[]): number[] | null {
  const dist = new Array<number>(n).fill(Infinity);
  dist[0] = 0; // @tr_bf_start
  for (let pass = 1; pass <= n; pass++) {
    let changed = false; // @tr_bf_round
    for (const e of edges) {
      if (dist[e.u] === Infinity) continue; // not reached yet @tr_bf_unreached
      if (dist[e.u] + e.w >= dist[e.v]) continue; // no cheaper this way @tr_bf_same
      dist[e.v] = dist[e.u] + e.w; // @tr_bf_relax
      changed = true;
    }
    if (!changed) return dist; // a quiet pass: every cost is final @tr_bf_done
  }
  return null; // still dropping after n passes: a loop of negative total
}`,
  },
};

export interface Parsed {
  /** The lines as shown, markers removed. */
  lines: string[];
  /** Line index for each marker key. */
  marks: Map<string, number>;
}

/** Strips the `@key` markers from trailing comments and records which line each key points at. */
export function parseListing(source: string): Parsed {
  const marks = new Map<string, number>();
  const lines = source.split('\n').map((raw, i) => {
    const at = raw.indexOf(' // ');
    if (at < 0 || !/@\w/.test(raw.slice(at))) return raw;
    const code = raw.slice(0, at);
    const comment = raw.slice(at + 4);
    for (const m of comment.matchAll(/@(\w+)/g)) if (m[1] && !marks.has(m[1])) marks.set(m[1], i);
    const words = comment.replace(/@\w+/g, '').trim();
    return words ? `${code} // ${words}` : code;
  });
  return { lines, marks };
}

/** The line to light for a step, from its most specific key to its most general; null if none applies. */
export function lineFor(parsed: Parsed, keys: readonly (string | undefined)[]): number | null {
  for (const k of keys) {
    if (k === undefined) continue;
    const line = parsed.marks.get(k);
    if (line !== undefined) return line;
  }
  return null;
}

/** The keys a step can light a line by, most specific first: its tag, its caption key, then its action. */
export function stepKeys(step: { action: string; tag?: string; say?: { key: string } }): (string | undefined)[] {
  return [step.tag, step.say?.key, step.action];
}

export type TokenKind = 'kw' | 'num' | 'str' | 'com' | 'fn' | 'plain';

const KEYWORDS = new Set([
  'function',
  'return',
  'const',
  'let',
  'for',
  'while',
  'if',
  'else',
  'continue',
  'break',
  'new',
  'of',
  'type',
  'null',
  'true',
  'false',
  'void',
  'number',
  'string',
  'boolean',
]);

/** Splits one line of TypeScript into tokens for colouring: keywords, numbers, strings, comments, calls. */
export function tokenize(line: string): { text: string; kind: TokenKind }[] {
  const out: { text: string; kind: TokenKind }[] = [];
  const re =
    /(\/\/.*$|\/\*.*?\*\/|\/\*.*$|`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*')|(\b\d+\b)|([A-Za-z_$][\w$]*)(\s*\()?|([^\w$'`/]+|[\s\S])/g;
  for (const m of line.matchAll(re)) {
    const [whole, str, num, word, call, other] = m;
    if (str !== undefined) out.push({ text: str, kind: str.startsWith('/') ? 'com' : 'str' });
    else if (num !== undefined) out.push({ text: num, kind: 'num' });
    else if (word !== undefined) {
      out.push({ text: word, kind: KEYWORDS.has(word) ? 'kw' : call ? 'fn' : 'plain' });
      if (call) out.push({ text: call, kind: 'plain' });
    } else if (other !== undefined) out.push({ text: other, kind: 'plain' });
    else out.push({ text: whole, kind: 'plain' });
  }
  return out;
}

/** The example as lines of code: one call and its result, or for a class, the calls made on one object. */
export function exampleLines(listing: Listing): string[] {
  const args = listing.args.map(show).join(', ');
  if (!listing.calls) return [`${listing.fn}(${args});`, `// → ${show(listing.expected)}`];
  const { name, steps } = listing.calls;
  const results = Array.isArray(listing.expected) ? listing.expected : [];
  return [
    `const ${name} = new ${listing.fn}(${args});`,
    ...steps.map(([method, ...rest], k) => {
      const call = `${name}.${method}(${rest.map(show).join(', ')});`;
      return results[k] === undefined ? call : `${call} // → ${show(results[k])}`;
    }),
  ];
}

/** Shows a value the way the example line prints it: arrays in brackets, objects with their fields, text quoted. */
export function show(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(show).join(', ')}]`;
  if (typeof value === 'string') return `'${value}'`;
  if (value && typeof value === 'object') {
    return `{ ${Object.entries(value)
      .map(([k, v]) => `${k}: ${show(v)}`)
      .join(', ')} }`;
  }
  return String(value);
}
