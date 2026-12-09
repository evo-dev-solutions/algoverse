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

/** A Huffman tree node as the drawing takes it. Leaves carry a letter; every node carries its count. */
export interface HuffNode {
  id: number;
  w: number;
  ch: string | null;
  left: HuffNode | null;
  right: HuffNode | null;
}

export type HuffAction = 'start' | 'pick' | 'merge' | 'codes' | 'done';

export interface HuffStep {
  /** The trees still waiting to be merged, in the order the algorithm keeps them. */
  forest: readonly HuffNode[];
  /** Ids of the two roots picked to merge, or of the new root, depending on the action. */
  focus: readonly number[];
  /** Each letter's code, once the tree is complete. */
  codes: Readonly<Record<string, string>> | null;
  action: HuffAction;
  message: string;
  say: Say;
}

export interface HuffTrace {
  text: string;
  steps: HuffStep[];
}

export const MAX_HUFF_TEXT = 24;

/** Sample texts for new data: each repeats some letters far more than others. */
export const HUFF_TEXTS: readonly string[] = ['ABRACADABRA', 'MISSISSIPPI', 'BANANABANDANA', 'TATATOTOTITUTU', 'EERIEEVENING'];

const copyTree = (n: HuffNode): HuffNode => ({
  ...n,
  left: n.left ? copyTree(n.left) : null,
  right: n.right ? copyTree(n.right) : null,
});

const label = (n: HuffNode): string => {
  const letters: string[] = [];
  const walk = (x: HuffNode | null): void => {
    if (!x) return;
    if (x.ch !== null) letters.push(x.ch);
    walk(x.left);
    walk(x.right);
  };
  walk(n);
  return letters.join('');
};

/**
 * Huffman coding: one tree per letter, weighted by its count; repeatedly merge the two lightest trees (ties go to
 * the earlier tree, letters in order of first appearance and merged trees at the end), then read each letter's code
 * on the path from the root: 0 for left, 1 for right. A text with one distinct letter gets the code 0.
 */
export function huffman(text: string): HuffTrace {
  const steps: HuffStep[] = [];
  const count = new Map<string, number>();
  for (const c of text) count.set(c, (count.get(c) ?? 0) + 1);
  let next = 0;
  let forest: HuffNode[] = [...count].map(([ch, w]) => ({ id: next++, w, ch, left: null, right: null }));
  let codes: Record<string, string> | null = null;
  const push = (action: HuffAction, focus: number[], key: TraceKey, vars: Vars = {}): void => {
    steps.push({ forest: forest.map(copyTree), focus, codes: codes ? { ...codes } : null, action, ...caption(key, vars) });
  };
  push('start', [], 'tr_hf_start', { n: text.length, k: forest.length });
  while (forest.length > 1) {
    forest = [...forest].sort((x, y) => x.w - y.w);
    const [a, b] = forest as [HuffNode, HuffNode];
    push('pick', [a.id, b.id], 'tr_hf_pick', { a: label(a), x: a.w, b: label(b), y: b.w });
    const made: HuffNode = { id: next++, w: a.w + b.w, ch: null, left: a, right: b };
    forest = [...forest.slice(2), made];
    push('merge', [made.id], 'tr_hf_merge', { a: label(a), b: label(b), w: made.w });
  }
  const root = forest[0];
  codes = {};
  const walk = (n: HuffNode, path: string): void => {
    if (n.ch !== null && codes) codes[n.ch] = path || '0';
    if (n.left) walk(n.left, path + '0');
    if (n.right) walk(n.right, path + '1');
  };
  if (root) walk(root, '');
  const list = Object.entries(codes)
    .map(([c, code]) => `${c} = ${code}`)
    .join(', ');
  push('codes', root ? [root.id] : [], 'tr_hf_codes', { list });
  const bits = [...text].reduce((sum, c) => sum + (codes?.[c]?.length ?? 0), 0);
  const fixed = text.length * Math.max(1, Math.ceil(Math.log2(count.size)));
  push('done', [], 'tr_hf_done', { bits, fixed, n: text.length });
  return { text, steps };
}

/** The topics this module draws, in learning order. */
export const GREEDY_ALGOS = {
  activity: activitySelection,
} as const;
export type GreedyId = keyof typeof GREEDY_ALGOS;
