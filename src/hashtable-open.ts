// Hash table with open addressing and linear probing, recorded as traces.
// Deleting leaves a tombstone so that later keys in the same probe run can still be found.
// The table doubles when more than half of the slots hold live keys; doubling drops every tombstone.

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

  private record(action: OpenAction, slot: number, key: number | null, message: string): void {
    this.steps.push({ action, slots: [...this.slots], tombstones: [...this.dead], slot, key, message });
  }

  private home(key: number): number {
    const m = this.slots.length;
    return ((key % m) + m) % m;
  }

  /** Stores a key, or updates it if it is already present. */
  set(key: number): void {
    const cap = this.slots.length;
    const h = this.home(key);
    this.record('hash', h, key, `h(${key}) = ${key} mod ${cap} = ${h}`);
    let firstDead = -1;
    for (let k = 0; k < cap; k++) {
      const i = (h + k) % cap;
      this.probes++;
      if (this.slots[i] === null) {
        const target = firstDead !== -1 ? firstDead : i;
        this.slots[target] = key;
        this.dead[target] = false;
        this.count++;
        this.record('insert', target, key, `${key} placed in slot ${target}${firstDead !== -1 ? ' (reusing a tombstone)' : ''}`);
        if (this.count * 2 > cap) this.grow();
        return;
      }
      if (this.dead[i]) {
        if (firstDead === -1) firstDead = i;
        this.record('probe', i, key, `Slot ${i} holds a tombstone: keep looking for ${key}`);
        continue;
      }
      if (this.slots[i] === key) {
        this.record('update', i, key, `${key} is already in slot ${i}`);
        return;
      }
      this.record('probe', i, key, `Slot ${i} holds ${this.slots[i]}: collision, probe the next slot`);
    }
    // No empty slot was found: the probe run covered the whole table. A tombstone may still take the key.
    if (firstDead !== -1) {
      this.slots[firstDead] = key;
      this.dead[firstDead] = false;
      this.count++;
      this.record('insert', firstDead, key, `${key} placed in slot ${firstDead}, a tombstone`);
      return;
    }
    this.grow();
    this.set(key);
  }

  /** Returns whether the key is present. */
  has(key: number): boolean {
    const cap = this.slots.length;
    const h = this.home(key);
    this.record('hash', h, key, `h(${key}) = ${h}: start probing there`);
    for (let k = 0; k < cap; k++) {
      const i = (h + k) % cap;
      this.probes++;
      if (this.slots[i] === null) break;
      if (!this.dead[i] && this.slots[i] === key) {
        this.record('find', i, key, `Found ${key} in slot ${i}`);
        return true;
      }
      this.record(
        'probe',
        i,
        key,
        this.dead[i]
          ? `Slot ${i} holds a tombstone: keep probing for ${key}`
          : `Slot ${i} holds ${this.slots[i]}, not ${key}: probe the next slot`,
      );
    }
    this.record('miss', -1, key, `${key} is not in the table`);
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
        this.record('delete', i, key, `${key} removed from slot ${i}, which becomes a tombstone`);
        return true;
      }
    }
    this.record('miss', -1, key, `${key} is not in the table: nothing to delete`);
    return false;
  }

  /** Doubles the table and reinserts every live key, which drops all tombstones. */
  private grow(): void {
    const old = this.keys();
    this.slots = new Array<number | null>(this.slots.length * 2).fill(null);
    this.dead = new Array<boolean>(this.slots.length).fill(false);
    this.count = 0;
    this.record('resize', -1, null, `Table is more than half full: capacity doubles to ${this.slots.length}`);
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
    this.record('resize', -1, null, `Every live key is rehashed into ${this.slots.length} slots`);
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
    this.record('done', -1, null, `Done: ${this.count} keys in ${this.slots.length} slots`);
    return this.steps;
  }
}
