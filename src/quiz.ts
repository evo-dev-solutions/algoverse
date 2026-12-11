// "Predict the next step" questions, built from a recorded trace. The question is asked on a comparison; the
// answer is the action of the step that really follows it, so a quiz can never disagree with the animation.

import type { ArrayAction, ArrayStep } from './sorting';
import type { Say, Vars } from './trace-text';

export interface Question {
  /** Index of the comparison step the question is asked on. */
  at: number;
  /** The action of the step that follows: the right answer. */
  answer: ArrayAction;
  /** The choices offered, in a stable order. Always contains the answer. */
  options: ArrayAction[];
}

const ORDER: readonly ArrayAction[] = ['compare', 'swap', 'write', 'found', 'miss', 'done'];

/** Every action that follows a comparison somewhere in this trace: the realistic choices for this algorithm. */
export function followers(steps: readonly ArrayStep[]): ArrayAction[] {
  const seen = new Set<ArrayAction>();
  for (let i = 0; i + 1 < steps.length; i++) {
    const here = steps[i];
    const next = steps[i + 1];
    if (here?.action === 'compare' && next) seen.add(next.action);
  }
  return ORDER.filter((a) => seen.has(a));
}

/**
 * The first comparison at or after `from` (wrapping round to the start once) with a step after it, or null
 * when the trace offers nothing to predict: no comparison, or only one thing that can ever follow one.
 */
export function nextQuestion(steps: readonly ArrayStep[], from: number): Question | null {
  const options = followers(steps);
  if (options.length < 2) return null;
  const n = steps.length;
  const start = Math.max(0, Math.min(from, n - 1));
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    const next = steps[i + 1];
    if (steps[i]?.action === 'compare' && next) return { at: i, answer: next.action, options };
  }
  return null;
}

/** A running score for one topic. */
export interface Score {
  asked: number;
  right: number;
}

export function record(score: Score, correct: boolean): Score {
  return { asked: score.asked + 1, right: score.right + (correct ? 1 : 0) };
}

/**
 * Questions on algorithms whose decisions show up as caption keys rather than comparisons (spanning trees,
 * shortest paths, tree rotations). A spec names the keys that are answers, and optionally the key of the step the
 * question is asked on; steps after such a step whose key is not an answer count as `other`.
 */
export interface KeyedSpec {
  /** The caption keys that answer the question, in the order the choices are shown. */
  keys: readonly string[];
  /** Ask only on steps with this key; without it, ask on the step before any step whose key is an answer. */
  on?: string;
  /** The answer when the step after an `on` step has none of the keys. */
  other?: string;
  /** Caption keys that mean the same answer, mapped to the answer they count as. */
  alias?: Readonly<Record<string, string>>;
  /** Whether the prompt's values come from the step asked on ('here') or the step that follows ('next'). */
  vars: 'here' | 'next';
}

export interface KeyedQuestion {
  at: number;
  answer: string;
  options: string[];
  /** Values for the prompt, from the step the spec says. */
  vars: Vars;
}

export const KEYED_QUIZZES: Readonly<Record<string, KeyedSpec>> = {
  kruskal: { keys: ['tr_kr_keep', 'tr_kr_skip'], vars: 'next' },
  bellman: { keys: ['tr_bf_relax', 'tr_bf_same', 'tr_bf_unreached'], vars: 'next' },
  cycle: { keys: ['tr_cy_tree', 'tr_cy_finished', 'tr_cy_found'], vars: 'next' },
  avl: { keys: ['tr_avl_rotr', 'tr_avl_rotl'], on: 'tr_avl_check', other: 'none', vars: 'here' },
  lcs: { keys: ['tr_dp_lcs_match', 'tr_dp_lcs_skip'], vars: 'next' },
  edit: { keys: ['tr_dp_ed_same', 'tr_dp_ed_diff'], vars: 'next' },
  knapsack: { keys: ['tr_dp_ks_nofit', 'tr_dp_ks_best'], vars: 'next' },
  coins: { keys: ['tr_dp_cc_fill', 'tr_dp_cc_none'], vars: 'next' },
  lis: { keys: ['tr_dp_lis_fill', 'tr_dp_lis_alone'], vars: 'next' },
  kadane: { keys: ['tr_dp_ka_extend', 'tr_dp_ka_restart'], vars: 'next' },
  uf: { keys: ['tr_uf_union', 'tr_uf_same'], vars: 'next' },
  pair: { keys: ['tr_tp_less', 'tr_tp_more', 'tr_tp_found'], vars: 'next' },
  window: { keys: ['tr_sw_better', 'tr_sw_worse'], vars: 'next' },
  lower: { keys: ['tr_lb_left', 'tr_lb_right'], vars: 'next' },
  prim: { keys: ['tr_pr_update'], on: 'tr_pr_take', other: 'prim_on', vars: 'here' },
  recursion: { keys: ['tr_rc_call', 'tr_rc_base'], on: 'tr_rc_call', vars: 'here' },
  activity: { keys: ['tr_as_keep', 'tr_as_skip'], on: 'tr_as_look', vars: 'here' },
  bst: {
    keys: ['bst_eq', 'tr_b_left', 'tr_b_right', 'tr_b_miss'],
    alias: { tr_b_found: 'bst_eq', tr_b_dup: 'bst_eq' },
    on: 'tr_b_compare',
    other: 'bst_down',
    vars: 'here',
  },
};

interface Said {
  /** Array steps caption only some of their steps; a step without a caption is never an answer. */
  say?: Say;
}

const answerAt = (spec: KeyedSpec, steps: readonly Said[], i: number): string | null => {
  const next = steps[i + 1];
  if (!next?.say) return null;
  const key = spec.alias?.[next.say.key] ?? next.say.key;
  if (spec.on !== undefined) {
    if (steps[i]?.say?.key !== spec.on) return null;
    return spec.keys.includes(key) ? key : (spec.other ?? null);
  }
  return spec.keys.includes(key) ? key : null;
};

/** Like nextQuestion, for a keyed spec: the first question at or after `from`, wrapping once, or null. */
export function nextKeyedQuestion(
  spec: KeyedSpec,
  steps: readonly Said[],
  from: number,
  /** More values for the prompt, for step i: what the page can read off its own drawing (a table's row and column). */
  extra: (i: number) => Vars = () => ({}),
): KeyedQuestion | null {
  const seen = new Set<string>();
  for (let i = 0; i < steps.length; i++) {
    const a = answerAt(spec, steps, i);
    if (a !== null) seen.add(a);
  }
  // A choice that never happens in this run would be a free wrong answer, but one that happens elsewhere in the
  // algorithm is fair: the choices are the spec's whole list, as long as this run has at least two outcomes.
  if (seen.size < 2) return null;
  const options = [...spec.keys, ...(spec.other ? [spec.other] : [])];
  const n = steps.length;
  const start = Math.max(0, Math.min(from, n - 1));
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    const answer = answerAt(spec, steps, i);
    if (answer === null) continue;
    const source = spec.vars === 'here' ? steps[i] : steps[i + 1];
    return { at: i, answer, options, vars: { ...(source?.say?.vars ?? {}), ...extra(i) } };
  }
  return null;
}
