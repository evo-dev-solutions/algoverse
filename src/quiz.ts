// "Predict the next step" questions, built from a recorded trace. The question is asked on a comparison; the
// answer is the action of the step that really follows it, so a quiz can never disagree with the animation.

import type { ArrayAction, ArrayStep } from './sorting';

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
