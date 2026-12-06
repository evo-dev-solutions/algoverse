// Hash table with separate chaining, recorded as traces. Keys are integers; the hash is key mod capacity.
// Each step holds a copy of every bucket, so the interface can show the chains, the chosen bucket and the
// collisions exactly as the table holds them.

export type HashAction = 'hash' | 'probe' | 'insert' | 'update' | 'delete' | 'find' | 'miss' | 'resize' | 'done';

export interface HashStep {
  action: HashAction;
  /** One array per bucket, each holding the keys in its chain from front to back. */
  buckets: number[][];
  /** The bucket this step looks at, or -1. */
  bucket: number;
  /** Key being handled, or null for steps that concern no key. */
  key: number | null;
  message: string;
}

export interface HashTrace {
  steps: HashStep[];
  /** Number of keys compared while walking chains (collisions along the way). */
  probes: number;
}

/** Chained hash table: capacity starts at `capacity` and doubles when the load factor passes 0.75. */
export class ChainedHashTable {
  private buckets: number[][];
  private size = 0;
  private probes = 0;
  readonly steps: HashStep[] = [];

  constructor(capacity = 8) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('capacity must be a positive integer');
    this.buckets = Array.from({ length: capacity }, () => []);
  }

  private copy(): number[][] {
    return this.buckets.map((b) => [...b]);
  }

  private record(action: HashAction, bucket: number, key: number | null, message: string): void {
    this.steps.push({ action, buckets: this.copy(), bucket, key, message });
  }

  private index(key: number): number {
    const m = this.buckets.length;
    return ((key % m) + m) % m;
  }

  /** Stores or updates a key. */
  set(key: number): void {
    const b = this.index(key);
    this.record('hash', b, key, `h(${key}) = ${key} mod ${this.buckets.length} = ${b}`);
    const chain = this.buckets[b] ?? [];
    const at = chain.indexOf(key);
    this.probes += chain.length;
    if (at !== -1) {
      this.record('update', b, key, `${key} is already in bucket ${b}: its value is replaced`);
      return;
    }
    if (chain.length > 0) {
      this.record('probe', b, key, `Collision: bucket ${b} already holds ${chain.length} key(s); chain it at the front`);
    }
    chain.unshift(key);
    this.buckets[b] = chain;
    this.size++;
    this.record('insert', b, key, `${key} inserted at the front of bucket ${b}`);
    if (this.size / this.buckets.length > 0.75) this.grow();
  }

  /** Returns whether the key is present. */
  has(key: number): boolean {
    const b = this.index(key);
    this.record('hash', b, key, `h(${key}) = ${b}: look in bucket ${b}`);
    const chain = this.buckets[b] ?? [];
    for (const k of chain) {
      this.probes++;
      this.record('probe', b, key, `Compare ${k} with ${key}`);
      if (k === key) {
        this.record('find', b, key, `Found ${key} in bucket ${b}`);
        return true;
      }
    }
    this.record('miss', b, key, `${key} is not in bucket ${b}`);
    return false;
  }

  /** Removes a key. Returns whether it was present. */
  delete(key: number): boolean {
    const b = this.index(key);
    this.record('hash', b, key, `h(${key}) = ${b}: look in bucket ${b}`);
    const chain = this.buckets[b] ?? [];
    const at = chain.indexOf(key);
    if (at === -1) {
      this.record('miss', b, key, `${key} is not in bucket ${b}: nothing to delete`);
      return false;
    }
    chain.splice(at, 1);
    this.size--;
    this.record('delete', b, key, `${key} unlinked from bucket ${b}`);
    return true;
  }

  get count(): number {
    return this.size;
  }

  /** All keys, in bucket order. */
  keys(): number[] {
    return this.buckets.flat();
  }

  private grow(): void {
    const old = this.buckets;
    this.buckets = Array.from({ length: old.length * 2 }, () => []);
    this.record('resize', -1, null, `Load factor above 0.75: capacity doubles to ${this.buckets.length}`);
    for (const chain of old) {
      for (const k of chain.slice().reverse()) {
        const b = this.index(k);
        this.buckets[b]?.unshift(k);
      }
    }
    this.record('resize', -1, null, `Every key is rehashed into ${this.buckets.length} buckets`);
  }

  trace(): HashTrace {
    this.record('done', -1, null, `Done: ${this.size} keys in ${this.buckets.length} buckets`);
    return { steps: this.steps, probes: this.probes };
  }
}
