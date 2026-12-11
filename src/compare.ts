// Every sort run on the same values, so the page can rank them by the work they really did on this input.
import type { ArrayStep, Trace } from './sorting';

/** Swaps plus writes up to step i: merge sort and the linear sorts move values by writing, not swapping. */
export function movesAt(steps: readonly ArrayStep[], i: number): number {
  let writes = 0;
  for (let k = 1; k <= i && k < steps.length; k++) if (steps[k]?.action === 'write') writes++;
  return (steps[Math.min(i, steps.length - 1)]?.swaps ?? 0) + writes;
}

export interface SortScore {
  id: string;
  /** Recorded steps, the start not counted: what a race plays one by one. */
  steps: number;
  comparisons: number;
  /** Swaps, or writes for the sorts that copy values. */
  moves: number;
}

/** Runs each sort on a copy of the values and returns their counts, fewest steps first (ties keep the given order). */
export function compareSorts(
  values: readonly number[],
  algos: Readonly<Record<string, (input: readonly number[]) => Trace>>,
): SortScore[] {
  const rows = Object.entries(algos).map(([id, run], order) => {
    const steps = run([...values]).steps;
    const last = steps.at(-1);
    return { id, order, steps: steps.length - 1, comparisons: last?.comparisons ?? 0, moves: movesAt(steps, steps.length - 1) };
  });
  rows.sort((a, b) => a.steps - b.steps || a.order - b.order);
  return rows.map(({ id, steps, comparisons, moves }) => ({ id, steps, comparisons, moves }));
}
