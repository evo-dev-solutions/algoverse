// Recursion as a call tree. Plain recursive Fibonacci calls itself twice per call, so the same values are
// computed again and again; with memoisation, a value is computed once and later calls reuse it. Every call,
// base case, return and reuse is a step, with the tree of calls as it stands.

import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type CallState = 'open' | 'done' | 'memo';

export interface CallNode {
  id: number;
  n: number;
  /** The call that made this one, or -1 for the first call. */
  parent: number;
  /** The value returned, once known. */
  value: number | null;
  state: CallState;
}

export type RecAction = 'start' | 'call' | 'base' | 'return' | 'memo' | 'done';

export interface RecStep {
  calls: readonly CallNode[];
  /** The call this step is about, or -1. */
  current: number;
  /** The calls waiting for an answer, outermost first: the call stack. */
  stack: readonly number[];
  action: RecAction;
  message: string;
  say: Say;
}

export interface RecTrace {
  n: number;
  memo: boolean;
  steps: RecStep[];
  /** How many times the function was called. */
  calls: number;
  value: number;
}

export function fibCalls(n: number, memo: boolean): RecTrace {
  const size = Math.max(0, Math.min(7, Math.floor(n)));
  const calls: CallNode[] = [];
  const stack: number[] = [];
  const steps: RecStep[] = [];
  const known = new Map<number, number>();
  const push = (action: RecAction, current: number, key: TraceKey, vars: Vars = {}): void => {
    steps.push({ calls: calls.map((c) => ({ ...c })), current, stack: [...stack], action, ...caption(key, vars) });
  };
  push('start', -1, memo ? 'tr_rc_start_memo' : 'tr_rc_start', { n: size });
  const fib = (k: number, parent: number): number => {
    const id = calls.length;
    const node: CallNode = { id, n: k, parent, value: null, state: 'open' };
    calls.push(node);
    const hit = known.get(k);
    if (hit !== undefined) {
      node.value = hit;
      node.state = 'memo';
      push('memo', id, 'tr_rc_memo', { n: k, v: hit });
      return hit;
    }
    stack.push(id);
    push('call', id, 'tr_rc_call', { n: k, d: stack.length - 1 });
    let v: number;
    if (k < 2) {
      v = k;
      node.value = v;
      node.state = 'done';
      push('base', id, 'tr_rc_base', { n: k, v });
    } else {
      const a = fib(k - 1, id);
      const b = fib(k - 2, id);
      v = a + b;
      if (memo) known.set(k, v);
      node.value = v;
      node.state = 'done';
      push('return', id, memo ? 'tr_rc_return_memo' : 'tr_rc_return', { n: k, a, b, v });
    }
    stack.pop();
    return v;
  };
  const value = fib(size, -1);
  push('done', 0, 'tr_rc_done', { n: size, v: value, calls: calls.length });
  return { n: size, memo, steps, calls: calls.length, value };
}
