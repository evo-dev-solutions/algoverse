// Union-find (disjoint sets) as a trace. Each set is a tree of parent pointers whose root names the set. Find
// follows the pointers up to the root, then points every node it passed straight at the root (path compression);
// union hangs the root of the smaller set under the root of the larger one (union by size).

import { mulberry32 } from './rng';
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export type UfAction = 'start' | 'find' | 'compress' | 'union' | 'same' | 'query' | 'done';

export interface UfStep {
  /** parent[i] is the node i points to; a root points to itself. */
  parent: readonly number[];
  /** For a root, the number of nodes in its set. */
  size: readonly number[];
  /** Nodes this step is about. */
  focus: readonly number[];
  /** The nodes a find walked, from the start up to the root. */
  path: readonly number[];
  action: UfAction;
  message: string;
  say: Say;
}

export const ufName = (i: number): string => String.fromCharCode(65 + i);

export class UnionFind {
  private readonly parent: number[];
  private readonly size: number[];
  readonly steps: UfStep[] = [];

  constructor(readonly n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = new Array<number>(n).fill(1);
    this.push('start', [], [], 'tr_uf_start', { n });
  }

  private push(action: UfAction, focus: number[], path: number[], key: TraceKey, vars: Vars = {}): void {
    this.steps.push({ parent: [...this.parent], size: [...this.size], focus, path, action, ...caption(key, vars) });
  }

  /** The root of x's set. Every node on the way is then pointed straight at it. */
  find(x: number): number {
    const path = [x];
    let r = x;
    while (this.parent[r] !== r) {
      r = this.parent[r] ?? r;
      path.push(r);
    }
    if (r === x) this.push('find', [x], path, 'tr_uf_root', { x: ufName(x) });
    else this.push('find', [x], path, 'tr_uf_find', { x: ufName(x), path: path.map(ufName).join(' → '), r: ufName(r) });
    const moved = path.filter((v) => this.parent[v] !== r && v !== r);
    for (const v of path) this.parent[v] = r;
    if (moved.length > 0) {
      this.push('compress', moved, path, 'tr_uf_compress', {
        k: moved.length,
        nodes: moved.map(ufName).join(', '),
        r: ufName(r),
      });
    }
    return r;
  }

  /** Joins the sets of a and b; false when they were already one set. */
  union(a: number, b: number): boolean {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) {
      this.push('same', [a, b], [], 'tr_uf_same', { a: ufName(a), b: ufName(b), r: ufName(ra) });
      return false;
    }
    if ((this.size[ra] ?? 1) < (this.size[rb] ?? 1)) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    this.size[ra] = (this.size[ra] ?? 1) + (this.size[rb] ?? 1);
    this.push('union', [ra, rb], [], 'tr_uf_union', {
      a: ufName(a),
      b: ufName(b),
      small: ufName(rb),
      big: ufName(ra),
      s: this.size[ra] ?? 0,
    });
    return true;
  }

  /** Whether a and b are in the same set. */
  connected(a: number, b: number): boolean {
    const same = this.find(a) === this.find(b);
    this.push('query', [a, b], [], same ? 'tr_uf_yes' : 'tr_uf_no', { a: ufName(a), b: ufName(b) });
    return same;
  }

  /** Number of sets. */
  get sets(): number {
    return this.parent.filter((p, i) => p === i).length;
  }

  trace(): UfStep[] {
    this.push('done', [], [], 'tr_uf_done', { k: this.sets });
    return this.steps;
  }
}

/**
 * The page's run on eight nodes, shuffled by the seed: two pairs make a set of four, two more pairs make
 * another, joining the two leaves a node three links from its root, and a find on it compresses the path.
 */
export function ufDemo(seed: number): UfStep[] {
  const rnd = mulberry32(seed * 2749 + 5);
  const p = Array.from({ length: 8 }, (_, i) => i);
  for (let i = p.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [p[i], p[j]] = [p[j] ?? 0, p[i] ?? 0];
  }
  const [a, b, c, d, e, f, g, h] = p as [number, number, number, number, number, number, number, number];
  const uf = new UnionFind(8);
  uf.union(a, b);
  uf.union(c, d);
  uf.union(a, c);
  uf.union(e, f);
  uf.connected(b, f);
  uf.union(g, h);
  uf.union(e, g);
  uf.union(b, f);
  uf.find(h);
  uf.union(d, h);
  uf.connected(d, g);
  return uf.trace();
}
