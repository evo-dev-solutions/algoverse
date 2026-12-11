// A Bloom filter as a trace: m bits, all 0 at first, and k hash functions. Adding a value sets the k bits it
// hashes to; asking for a value checks them. One bit still 0 proves the value was never added. All k bits at 1
// only means "maybe": other values may have set them, which is a false positive.

import { mulberry32 } from './rng';
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type BlAction = 'start' | 'set' | 'check' | 'answer' | 'done';

export interface BlStep {
  bits: readonly boolean[];
  /** The value being added or asked about, or null. */
  value: number | null;
  /** The bits that value hashes to, in hash order (repeats possible). */
  positions: readonly number[];
  /** The bit this step sets or checks. */
  active: number | null;
  /** The values added so far. */
  added: readonly number[];
  action: BlAction;
  message: string;
  say: Say;
}

/** The k = 3 hash functions, h(x) = (a·x + b) mod m: odd multipliers spread whole numbers over the bits. */
export const HASHES: readonly (readonly [number, number])[] = [
  [7, 3],
  [11, 5],
  [13, 1],
];

export class BloomFilter {
  readonly bits: boolean[];
  readonly steps: BlStep[] = [];
  private readonly added: number[] = [];

  constructor(readonly m = 16) {
    this.bits = new Array<boolean>(m).fill(false);
    this.push('start', null, [], null, 'tr_bl_start', { m, k: HASHES.length });
  }

  positions(x: number): number[] {
    return HASHES.map(([a, b]) => (((a * x + b) % this.m) + this.m) % this.m);
  }

  private push(
    action: BlAction,
    value: number | null,
    positions: number[],
    active: number | null,
    key: TraceKey,
    vars: Vars = {},
  ): void {
    this.steps.push({
      bits: [...this.bits],
      value,
      positions,
      active,
      added: [...this.added],
      action,
      ...caption(key, vars),
    });
  }

  add(x: number): void {
    const ps = this.positions(x);
    if (!this.added.includes(x)) this.added.push(x);
    ps.forEach((p, i) => {
      const [a, b] = HASHES[i] ?? [0, 0];
      const was = this.bits[p] ?? false;
      this.bits[p] = true;
      this.push('set', x, ps, p, was ? 'tr_bl_already' : 'tr_bl_set', { x, i: i + 1, a, b, p, m: this.m });
    });
  }

  /** True when every bit of x is 1: x was added, or this is a false positive. */
  has(x: number): boolean {
    const ps = this.positions(x);
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i] ?? 0;
      const [a, b] = HASHES[i] ?? [0, 0];
      if (!this.bits[p]) {
        this.push('check', x, ps, p, 'tr_bl_off', { x, i: i + 1, a, b, p, m: this.m });
        this.push('answer', x, ps, p, 'tr_bl_no', { x, p });
        return false;
      }
      this.push('check', x, ps, p, 'tr_bl_on', { x, i: i + 1, a, b, p, m: this.m });
    }
    if (this.added.includes(x)) this.push('answer', x, ps, null, 'tr_bl_member', { x });
    else {
      const by = this.added.filter((y) => this.positions(y).some((q) => ps.includes(q)));
      this.push('answer', x, ps, null, 'tr_bl_false', { x, list: by.join(', ') });
    }
    return true;
  }

  trace(): BlStep[] {
    const ones = this.bits.filter(Boolean).length;
    this.push('done', null, [], null, 'tr_bl_done', { n: this.added.length, ones, m: this.m });
    return this.steps;
  }
}

/**
 * The page's run: five values from the seed are added, then three questions: a value that was added, a value
 * with a bit still 0, and, when the bits allow one, a value never added whose bits are all 1.
 */
export function bloomDemo(seed: number): BlStep[] {
  const rnd = mulberry32(seed * 4241 + 7);
  const f = new BloomFilter(16);
  const values: number[] = [];
  while (values.length < 5) {
    const v = 1 + Math.floor(rnd() * 99);
    if (!values.includes(v)) values.push(v);
  }
  for (const v of values) f.add(v);
  f.has(values[2] ?? 1);
  const start = Math.floor(rnd() * 99);
  const absent = Array.from({ length: 99 }, (_, i) => 1 + ((start + i) % 99)).filter((v) => !values.includes(v));
  const allOn = (v: number): boolean => f.positions(v).every((p) => f.bits[p]);
  const miss = absent.find((v) => !allOn(v));
  if (miss !== undefined) f.has(miss);
  const ghost = absent.find(allOn);
  if (ghost !== undefined) f.has(ghost);
  return f.trace();
}
