// Hash table with open addressing and linear probing, recorded as traces.
// Deleting leaves a tombstone so that later keys in the same probe run can still be found.
// The table doubles when more than half of the slots hold live keys; doubling drops every tombstone.
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type OpenAction = 'hash' | 'probe' | 'insert' | 'update' | 'delete' | 'find' | 'miss' | 'resize' | 'done';

export interface OpenStep {
  action: OpenAction;
  /** Each slot: the key it holds (a tombstone keeps its old key), or null when empty. */
  slots: (number | null)[];
  /** True for slots holding a tombstone (deleted). */
  tombstones: boolean[];
  /** The slot being examined in this step, or -1. */
  slot: number;
  key: number | null;
  message: string;
  say: Say;
  /** Which line of the code listing did this step, when the caption alone is not enough. */
  tag?: string;
}

export class OpenHashTable {
  private slots: (number | null)[];
  private dead: boolean[];
  private count = 0;
  private probes = 0;
  readonly steps: OpenStep[] = [];

  constructor(capacity = 8) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('capacity must be a positive integer');
    this.slots = new Array<number | null>(capacity).fill(null);
    this.dead = new Array<boolean>(capacity).fill(false);
  }

  private record(action: OpenAction, slot: number, key: number | null, text: TraceKey, vars: Vars = {}, tag?: string): void {
    this.steps.push({
      action,
      slots: [...this.slots],
      tombstones: [...this.dead],
      slot,
      key,
      ...caption(text, vars),
      ...(tag ? { tag } : {}),
    });
  }

  private home(key: number): number {
    const m = this.slots.length;
    return ((key % m) + m) % m;
  }

  /** Stores a key, or updates it if it is already present. */
  set(key: number): void {
    const cap = this.slots.length;
    const h = this.home(key);
    this.record('hash', h, key, 'tr_h_hash', { key, m: cap, b: h });
    let firstDead = -1;
    for (let k = 0; k < cap; k++) {
      const i = (h + k) % cap;
      this.probes++;
      if (this.slots[i] === null) {
        const target = firstDead !== -1 ? firstDead : i;
        this.slots[target] = key;
        this.dead[target] = false;
        this.count++;
        this.record('insert', target, key, firstDead !== -1 ? 'tr_o_place_reuse' : 'tr_o_place', { key, i: target });
        if (this.count * 2 > cap) this.grow();
        return;
      }
      if (this.dead[i]) {
        if (firstDead === -1) firstDead = i;
        this.record('probe', i, key, 'tr_o_tomb', { i, key });
        continue;
      }
      if (this.slots[i] === key) {
        this.record('update', i, key, 'tr_o_update', { key, i });
        return;
      }
      this.record('probe', i, key, 'tr_o_collision', { i, x: this.slots[i] ?? '' });
    }
    // No empty slot was found: the probe run covered the whole table. A tombstone may still take the key.
    if (firstDead !== -1) {
      this.slots[firstDead] = key;
      this.dead[firstDead] = false;
      this.count++;
      this.record('insert', firstDead, key, 'tr_o_place_tomb', { key, i: firstDead });
      return;
    }
    this.grow();
    this.set(key);
  }

  /** Returns whether the key is present. */
  has(key: number): boolean {
    const cap = this.slots.length;
    const h = this.home(key);
    this.record('hash', h, key, 'tr_o_start', { key, b: h });
    for (let k = 0; k < cap; k++) {
      const i = (h + k) % cap;
      this.probes++;
      if (this.slots[i] === null) break;
      if (!this.dead[i] && this.slots[i] === key) {
        this.record('find', i, key, 'tr_o_found', { key, i });
        return true;
      }
      this.record(
        'probe',
        i,
        key,
        this.dead[i] ? 'tr_o_tomb' : 'tr_o_next',
        { i, key, x: this.slots[i] ?? '' },
        this.dead[i] ? 'hasTomb' : undefined,
      );
    }
    this.record('miss', -1, key, 'tr_o_miss', { key });
    return false;
  }

  /** Removes a key by leaving a tombstone. Returns whether it was present. */
  delete(key: number): boolean {
    const cap = this.slots.length;
    const h = this.home(key);
    for (let k = 0; k < cap; k++) {
      const i = (h + k) % cap;
      if (this.slots[i] === null) break;
      if (!this.dead[i] && this.slots[i] === key) {
        this.dead[i] = true;
        this.count--;
        this.record('delete', i, key, 'tr_o_delete', { key, i });
        return true;
      }
    }
    this.record('miss', -1, key, 'tr_o_miss_del', { key });
    return false;
  }

  /** Doubles the table and reinserts every live key, which drops all tombstones. */
  private grow(): void {
    const old = this.keys();
    this.slots = new Array<number | null>(this.slots.length * 2).fill(null);
    this.dead = new Array<boolean>(this.slots.length).fill(false);
    this.count = 0;
    this.record('resize', -1, null, 'tr_o_grow', { n: this.slots.length });
    for (const key of old) {
      const cap = this.slots.length;
      for (let k = 0; k < cap; k++) {
        const i = (this.home(key) + k) % cap;
        if (this.slots[i] === null) {
          this.slots[i] = key;
          this.count++;
          break;
        }
      }
    }
    this.record('resize', -1, null, 'tr_o_rehash', { n: this.slots.length });
  }

  get size(): number {
    return this.count;
  }

  /** Live keys in slot order. */
  keys(): number[] {
    const out: number[] = [];
    this.slots.forEach((v, i) => {
      if (v !== null && !this.dead[i]) out.push(v);
    });
    return out;
  }

  get probeCount(): number {
    return this.probes;
  }

  trace(): OpenStep[] {
    this.record('done', -1, null, 'tr_o_done', { n: this.count, m: this.slots.length });
    return this.steps;
  }
}
