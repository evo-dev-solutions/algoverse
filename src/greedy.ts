// Greedy algorithms: one choice at a time, never taken back. Activity selection keeps the most activities that do
// not overlap by always taking the one that finishes first among those still possible. Every step records the
// state of each activity, the time from which the room is free, and a caption.

import { mulberry32 } from './rng';
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export interface Activity {
  start: number;
  end: number;
}

export type SlotState = 'idle' | 'active' | 'kept' | 'dropped';
export type GreedyAction = 'start' | 'sort' | 'look' | 'keep' | 'skip' | 'done';

export interface GreedyStep {
  /** Activity indexes in the order drawn: as given at the start, by end time once sorted. */
  rows: readonly number[];
  states: readonly SlotState[];
  /** The time the last kept activity ends, or null before any is kept. */
  free: number | null;
  /** Kept activity indexes, in the order they were kept. */
  kept: readonly number[];
  action: GreedyAction;
  message: string;
  say: Say;
}

export interface GreedyTrace {
  acts: readonly Activity[];
  steps: GreedyStep[];
}

/** Activity names as the page shows them. */
export const actName = (i: number): string => String.fromCharCode(65 + i);

/** The day the timeline shows, in hours. */
export const DAY = 24;

/** Nine activities of 2 to 7 hours inside the day, reproducible from the seed. */
export function makeActivities(seed: number, n = 9): Activity[] {
  const rnd = mulberry32(seed * 7919 + 5);
  return Array.from({ length: n }, () => {
    const len = 2 + Math.floor(rnd() * 6);
    const start = Math.floor(rnd() * (DAY - len + 1));
    return { start, end: start + len };
  });
}

/** Earliest finish first: sort by end time (ties keep their order), then keep each activity that starts after the last kept one ends. */
export function activitySelection(acts: readonly Activity[]): GreedyTrace {
  const steps: GreedyStep[] = [];
  const states: SlotState[] = acts.map(() => 'idle');
  const kept: number[] = [];
  let rows: number[] = acts.map((_, i) => i);
  let free: number | null = null;
  const push = (action: GreedyAction, key: TraceKey, vars: Vars = {}): void => {
    steps.push({ rows: [...rows], states: [...states], free, kept: [...kept], action, ...caption(key, vars) });
  };
  push('start', 'tr_as_start', { n: acts.length });
  rows = [...rows].sort((a, b) => (acts[a]?.end ?? 0) - (acts[b]?.end ?? 0));
  push('sort', 'tr_as_sort');
  for (const i of rows) {
    const a = acts[i];
    if (!a) continue;
    const vars = { a: actName(i), s: a.start, e: a.end, t: free ?? '–' };
    states[i] = 'active';
    push('look', 'tr_as_look', vars);
    if (free !== null && a.start < free) {
      states[i] = 'dropped';
      push('skip', 'tr_as_skip', vars);
    } else {
      states[i] = 'kept';
      kept.push(i);
      free = a.end;
      push('keep', 'tr_as_keep', vars);
    }
  }
  push('done', 'tr_as_done', { k: kept.length, list: kept.map(actName).join(', ') });
  return { acts, steps };
}

/** The topics this module draws, in learning order. */
export const GREEDY_ALGOS = {
  activity: activitySelection,
} as const;
export type GreedyId = keyof typeof GREEDY_ALGOS;
