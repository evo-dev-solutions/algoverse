// Non-comparison sorts as traces. They never compare two values; they read each element (recorded as
// a 'compare' step with one index, so every read is counted and shown, tagged with the pass it belongs to)
// and place values by their digits or count.
// Their traces use the shared Recorder: placement writes into positions of the array, so, as with merge sort,
// a snapshot in the middle of a write pass is not a permutation. The final state is still checked by tests.
import { Recorder, type Trace } from './sorting';

/**
 * Counting sort. Works for any integers; the range is offset by the minimum, so negatives are fine.
 * Stable: equal values keep their order (they are equal integers, so only the trace shows the placement order).
 */
export function countingSort(input: readonly number[]): Trace {
  const r = new Recorder(input);
  const n = r.a.length;
  if (n === 0) return { steps: r.finishSort(), result: -1 };

  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < n; i++) {
    const v = r.see(i, 'range');
    if (v < min) min = v;
    if (v > max) max = v;
  }

  const k = max - min + 1;
  const counts = new Array<number>(k).fill(0);
  for (let i = 0; i < n; i++) counts[r.see(i, 'count') - min]!++;

  // Prefix sums: counts[v] becomes the first output index for value v + min.
  let total = 0;
  for (let v = 0; v < k; v++) {
    const c = counts[v] ?? 0;
    counts[v] = total;
    total += c;
  }

  const out = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    const v = r.see(i);
    const pos = counts[v - min] ?? 0;
    out[pos] = v;
    counts[v - min] = pos + 1;
  }

  for (let i = 0; i < n; i++) r.write(i, out[i] ?? 0);
  return { steps: r.finishSort(), result: -1 };
}

/**
 * Least-significant-digit radix sort in base 10. Only for non-negative integers.
 * Each pass is a stable counting sort on one digit, so equal digits keep their order from the previous pass.
 */
export function radixSort(input: readonly number[]): Trace {
  if (input.some((v) => v < 0 || !Number.isInteger(v))) {
    throw new RangeError('radix sort takes non-negative integers');
  }
  const r = new Recorder(input);
  const n = r.a.length;
  if (n === 0) return { steps: r.finishSort(), result: -1 };

  let max = 0;
  for (let i = 0; i < n; i++) max = Math.max(max, r.see(i, 'range'));

  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const counts = new Array<number>(10).fill(0);
    for (let i = 0; i < n; i++) counts[Math.floor(r.see(i, 'count') / exp) % 10]!++;

    let total = 0;
    for (let d = 0; d < 10; d++) {
      const c = counts[d] ?? 0;
      counts[d] = total;
      total += c;
    }

    const out = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
      const v = r.see(i);
      const d = Math.floor(v / exp) % 10;
      const pos = counts[d] ?? 0;
      out[pos] = v;
      counts[d] = pos + 1;
    }

    for (let i = 0; i < n; i++) r.write(i, out[i] ?? 0);
  }
  return { steps: r.finishSort(), result: -1 };
}

/**
 * Bucket sort for integers. The value range is split into `buckets` equal parts; each value is read and
 * dropped into its bucket. Each bucket is then sorted by insertion and written back in order.
 * Only the distribution and the write-back appear in the trace: the insertion inside a bucket runs on a
 * temporary list and is not traced one comparison at a time.
 */
export function bucketSort(input: readonly number[], buckets = 5): Trace {
  if (!Number.isInteger(buckets) || buckets < 1) throw new RangeError('buckets must be a positive integer');
  const r = new Recorder(input);
  const n = r.a.length;
  if (n === 0) return { steps: r.finishSort(), result: -1 };

  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < n; i++) {
    const v = r.see(i, 'range');
    if (v < min) min = v;
    if (v > max) max = v;
  }

  const span = max - min + 1;
  const bins: number[][] = Array.from({ length: buckets }, () => []);
  for (let i = 0; i < n; i++) {
    const v = r.see(i);
    const b = Math.min(buckets - 1, Math.floor(((v - min) * buckets) / span));
    bins[b]?.push(v);
  }

  let pos = 0;
  for (const bin of bins) {
    for (let k = 1; k < bin.length; k++) {
      const x = bin[k] as number;
      let j = k - 1;
      while (j >= 0 && (bin[j] as number) > x) {
        bin[j + 1] = bin[j] as number;
        j--;
      }
      bin[j + 1] = x;
    }
    for (const v of bin) r.write(pos++, v);
  }
  return { steps: r.finishSort(), result: -1 };
}

export const LINEAR_SORTS = {
  counting: countingSort,
  radix: radixSort,
  bucket: bucketSort,
} as const;
