// Graphs drawn as nodes and edges, and four algorithms on them: topological sort (Kahn), the minimum spanning
// tree by Kruskal (with union-find) and by Prim, and shortest paths with negative weights by Bellman-Ford. Every step records the state of each node and edge,
// a small label per node (arrows still to come, group, or cheapest known link) and a caption.

import { mulberry32 } from './rng';
import { caption, type Say, type TraceKey, type Vars } from './trace-text';

export interface Edge {
  u: number;
  v: number;
  w: number;
}

export interface Net {
  /** Node positions, from 0 to 1 across and down the stage. */
  pos: readonly (readonly [number, number])[];
  edges: readonly Edge[];
  /** Whether edges point from u to v. */
  directed: boolean;
  /** Whether the weights matter, so the drawing shows them. */
  weighted: boolean;
}

export type NodeState = 'idle' | 'ready' | 'active' | 'done';
export type EdgeState = 'idle' | 'active' | 'kept' | 'dropped';
export type NetAction = 'start' | 'take' | 'edge' | 'ready' | 'keep' | 'skip' | 'update' | 'done';

export interface NetStep {
  nodes: readonly NodeState[];
  edges: readonly EdgeState[];
  /** A short label shown by each node, or null for none. */
  labels: readonly (string | null)[];
  /** The output so far: nodes in order (topological sort) or kept edge indexes (spanning trees). */
  order: readonly number[];
  /** Total weight of the kept edges; for Bellman-Ford, the number of cost updates so far. */
  total: number;
  /** The current pass over the edges (Bellman-Ford), or 0. */
  round: number;
  /** Text to show on each edge instead of its weight (max flow: flow / capacity). */
  edgeText?: readonly string[];
  action: NetAction;
  message: string;
  say: Say;
}

export interface NetTrace {
  net: Net;
  steps: NetStep[];
}

/** Node names as the page shows them. */
export const name = (i: number): string => String.fromCharCode(65 + i);

// Seven places that read well on a wide stage, and the edges between neighbours that never cross each other.
const PLACES: readonly (readonly [number, number])[] = [
  [0.08, 0.5],
  [0.3, 0.14],
  [0.3, 0.86],
  [0.5, 0.5],
  [0.7, 0.14],
  [0.7, 0.86],
  [0.92, 0.5],
];
const CANDIDATES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [3, 5],
  [2, 5],
  [4, 6],
  [5, 6],
  [3, 6],
];

/**
 * A connected graph on the seven places, reproducible from the seed: a random spanning tree of the candidate
 * edges, plus each other candidate with even odds, weights 1 to 9. A directed graph points every edge from the
 * earlier to the later node of a random order, so it never has a cycle. A signed graph is directed, starts that
 * order at A so A reaches as much as it can, and shifts weights to -2 to 6.
 */
export function makeNet(seed: number, directed: boolean, signed = false, cyclic: boolean | number = false): Net {
  const rnd = mulberry32(seed * 104729 + (signed ? 11 : directed ? 7 : 3));
  const order = CANDIDATES.map((e, i) => ({ e, i, r: rnd() })).sort((a, b) => a.r - b.r);
  const parent = PLACES.map((_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x] ?? x)));
  const chosen = new Set<number>();
  for (const { e, i } of order) {
    const [a, b] = e;
    if (find(a) !== find(b)) {
      parent[find(a)] = find(b);
      chosen.add(i);
    }
  }
  for (let i = 0; i < CANDIDATES.length; i++) if (!chosen.has(i) && rnd() < 0.5) chosen.add(i);
  // A signed graph points its edges left to right (with a random order inside a column), so A, on the far left,
  // reaches most nodes.
  const rank = PLACES.map(([x]) => (signed ? x : 0) + rnd() * (signed ? 0.01 : 1));
  const edges: Edge[] = [...chosen]
    .sort((a, b) => a - b)
    .map((i) => {
      const [a, b] = CANDIDATES[i] ?? [0, 1];
      const w = 1 + Math.floor(rnd() * 9) - (signed ? 3 : 0);
      if (!directed && !signed) return { u: a, v: b, w };
      return (rank[a] ?? 0) < (rank[b] ?? 0) ? { u: a, v: b, w } : { u: b, v: a, w };
    });
  if (signed) {
    // Bellman-Ford's passes go through the edges in list order; a shuffled list sometimes needs a second pass.
    for (let i = edges.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [edges[i], edges[j]] = [edges[j] as Edge, edges[i] as Edge];
    }
  }
  if (cyclic === true && rnd() < 0.6) closeLoop(edges);
  // Several loops: turn round that many arrows, picked at random among those that close one.
  if (typeof cyclic === 'number') {
    const turned = new Set<number>();
    for (let i = 0; i < cyclic; i++) {
      const options = edges.flatMap((e, k) => (!turned.has(k) && reaches(edges, e.u, e.v, k) ? [k] : []));
      const k = options[Math.floor(rnd() * options.length)];
      const e = k === undefined ? undefined : edges[k];
      if (k === undefined || !e) break;
      edges[k] = { u: e.v, v: e.u, w: e.w };
      turned.add(k);
    }
  }
  return { pos: PLACES, edges, directed: directed || signed, weighted: !directed || signed };
}

/** Whether v can be reached from u without using edge `skip`. */
function reaches(edges: readonly Edge[], u: number, v: number, skip: number): boolean {
  const seen = new Set([u]);
  const todo = [u];
  while (todo.length) {
    const x = todo.pop() ?? u;
    if (x === v) return true;
    edges.forEach((e, k) => {
      if (k !== skip && e.u === x && !seen.has(e.v)) {
        seen.add(e.v);
        todo.push(e.v);
      }
    });
  }
  return false;
}

/** Turns one arrow around where another way already leads from its start to its end, which closes a loop. */
function closeLoop(edges: Edge[]): void {
  const k = edges.findIndex((e, i) => reaches(edges, e.u, e.v, i));
  const e = edges[k];
  if (e) edges[k] = { u: e.v, v: e.u, w: e.w };
}

class Recorder {
  readonly nodes: NodeState[];
  readonly edges: EdgeState[];
  readonly labels: (string | null)[];
  readonly order: number[] = [];
  total = 0;
  round = 0;
  edgeText: string[] | null = null;
  readonly steps: NetStep[] = [];

  constructor(net: Net) {
    this.nodes = net.pos.map(() => 'idle');
    this.edges = net.edges.map(() => 'idle');
    this.labels = net.pos.map(() => null);
  }

  push(action: NetAction, key: TraceKey, vars: Vars = {}): void {
    this.steps.push({
      nodes: [...this.nodes],
      edges: [...this.edges],
      labels: [...this.labels],
      order: [...this.order],
      total: this.total,
      round: this.round,
      ...(this.edgeText ? { edgeText: [...this.edgeText] } : {}),
      action,
      ...caption(key, vars),
    });
  }
}

/** Kahn's topological sort: repeatedly output a node with no arrow left coming in. Ties go to the earlier name. */
export function topoSort(net: Net): NetTrace {
  const t = new Recorder(net);
  const n = net.pos.length;
  const indeg = new Array<number>(n).fill(0);
  for (const e of net.edges) indeg[e.v] = (indeg[e.v] ?? 0) + 1;
  indeg.forEach((d, i) => (t.labels[i] = String(d)));
  const ready: number[] = [];
  indeg.forEach((d, i) => {
    if (d === 0) {
      ready.push(i);
      t.nodes[i] = 'ready';
    }
  });
  t.push('start', 'tr_topo_start', { r: ready.map(name).join(', ') });
  while (ready.length) {
    ready.sort((a, b) => a - b);
    const u = ready.shift() ?? 0;
    t.nodes[u] = 'active';
    t.order.push(u);
    t.push('take', 'tr_topo_take', { u: name(u), order: t.order.map(name).join(', ') });
    net.edges.forEach((e, k) => {
      if (e.u !== u) return;
      t.edges[k] = 'active';
      indeg[e.v] = (indeg[e.v] ?? 1) - 1;
      t.labels[e.v] = String(indeg[e.v]);
      t.push('edge', 'tr_topo_edge', { u: name(u), v: name(e.v), k: indeg[e.v] ?? 0 });
      t.edges[k] = 'kept';
      if (indeg[e.v] === 0) {
        ready.push(e.v);
        t.nodes[e.v] = 'ready';
        t.push('ready', 'tr_topo_ready', { v: name(e.v) });
      }
    });
    t.nodes[u] = 'done';
  }
  t.push('done', 'tr_topo_done', { order: t.order.map(name).join(', ') });
  return { net, steps: t.steps };
}

/** Kruskal: take edges from lightest to heaviest, skipping any that would close a loop (checked by union-find). */
export function kruskal(net: Net): NetTrace {
  const t = new Recorder(net);
  const n = net.pos.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    let r = x;
    while (parent[r] !== r) r = parent[r] ?? r;
    // Path compression: every node on the way now points straight at the root.
    let y = x;
    while (parent[y] !== r) {
      const next = parent[y] ?? r;
      parent[y] = r;
      y = next;
    }
    return r;
  };
  const relabel = (): void => {
    for (let i = 0; i < n; i++) t.labels[i] = name(find(i));
  };
  relabel();
  const sorted = net.edges.map((e, k) => ({ e, k })).sort((a, b) => a.e.w - b.e.w || a.k - b.k);
  t.push('start', 'tr_kr_start', { m: net.edges.length });
  for (const { e, k } of sorted) {
    if (t.order.length === n - 1) break;
    t.edges[k] = 'active';
    t.nodes[e.u] = 'active';
    t.nodes[e.v] = 'active';
    const a = find(e.u);
    const b = find(e.v);
    const vars = { u: name(e.u), v: name(e.v), w: e.w };
    if (a !== b) {
      parent[a] = b;
      t.order.push(k);
      t.total += e.w;
      relabel();
      t.push('keep', 'tr_kr_keep', { ...vars, t: t.total });
      t.edges[k] = 'kept';
    } else {
      t.push('skip', 'tr_kr_skip', vars);
      t.edges[k] = 'dropped';
    }
    t.nodes[e.u] = 'done';
    t.nodes[e.v] = 'done';
  }
  t.push('done', 'tr_mst_done', { k: t.order.length, t: t.total });
  return { net, steps: t.steps };
}

/** Prim from node A: grow one tree, always adding the cheapest edge that leaves it. Ties go to the earlier name. */
export function prim(net: Net): NetTrace {
  const t = new Recorder(net);
  const n = net.pos.length;
  const key = new Array<number>(n).fill(Infinity);
  const via = new Array<number>(n).fill(-1);
  const inTree = new Array<boolean>(n).fill(false);
  key[0] = 0;
  t.labels[0] = '0';
  t.nodes[0] = 'ready';
  t.push('start', 'tr_pr_start', { s: name(0) });
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let i = 0; i < n; i++)
      if (!inTree[i] && (key[i] ?? Infinity) < Infinity && (u < 0 || (key[i] ?? 0) < (key[u] ?? 0))) u = i;
    if (u < 0) break;
    inTree[u] = true;
    t.nodes[u] = 'active';
    const k = via[u] ?? -1;
    if (k >= 0) {
      const e = net.edges[k];
      t.edges[k] = 'kept';
      t.order.push(k);
      t.total += e?.w ?? 0;
      t.push('take', 'tr_pr_take', { v: name(u), u: name(e ? (e.u === u ? e.v : e.u) : 0), w: e?.w ?? 0, t: t.total });
    } else {
      t.push('take', 'tr_pr_first', { v: name(u) });
    }
    net.edges.forEach((e, j) => {
      if (e.u !== u && e.v !== u) return;
      const x = e.u === u ? e.v : e.u;
      if (inTree[x] || e.w >= (key[x] ?? Infinity)) return;
      const old = via[x] ?? -1;
      if (old >= 0) t.edges[old] = 'dropped';
      key[x] = e.w;
      via[x] = j;
      t.labels[x] = String(e.w);
      t.nodes[x] = 'ready';
      t.edges[j] = 'active';
      t.push('update', 'tr_pr_update', { u: name(u), x: name(x), w: e.w });
    });
    t.nodes[u] = 'done';
  }
  // Candidate edges that never joined the tree are left out of the drawing's highlights.
  t.edges.forEach((s, j) => {
    if (s === 'active') t.edges[j] = 'dropped';
  });
  t.push('done', 'tr_mst_done', { k: t.order.length, t: t.total });
  return { net, steps: t.steps };
}

/**
 * Bellman-Ford from A: pass over every edge, lowering a node's cost whenever an edge reaches it more cheaply, until a
 * whole pass changes nothing. Unlike Dijkstra it accepts negative weights. A pass still changing costs after V passes
 * would mean a loop of negative total; the graphs here never loop, so that branch only appears in the code.
 */
export function bellmanFord(net: Net): NetTrace {
  const t = new Recorder(net);
  const n = net.pos.length;
  const dist = new Array<number>(n).fill(Infinity);
  const via = new Array<number>(n).fill(-1);
  const show = (d: number): string => (d === Infinity ? '∞' : String(d));
  dist[0] = 0;
  dist.forEach((d, i) => (t.labels[i] = show(d)));
  t.nodes[0] = 'ready';
  t.push('start', 'tr_bf_start', { s: name(0) });
  for (let round = 1; round <= n; round++) {
    t.round = round;
    dist.forEach((d, i) => {
      if (d < Infinity) t.nodes[i] = 'done';
    });
    t.push('take', 'tr_bf_round', { r: round });
    let changed = false;
    net.edges.forEach((e, k) => {
      const before = t.edges[k] ?? 'idle';
      t.edges[k] = 'active';
      const du = dist[e.u] ?? Infinity;
      const dv = dist[e.v] ?? Infinity;
      const vars = { u: name(e.u), v: name(e.v), w: e.w };
      if (du === Infinity) {
        t.push('skip', 'tr_bf_unreached', vars);
      } else if (du + e.w >= dv) {
        t.push('skip', 'tr_bf_same', { ...vars, d: du, x: du + e.w, y: dv });
      } else {
        const old = via[e.v] ?? -1;
        if (old >= 0) t.edges[old] = 'dropped';
        dist[e.v] = du + e.w;
        via[e.v] = k;
        t.labels[e.v] = show(du + e.w);
        t.nodes[e.v] = 'ready';
        t.total++;
        t.push('update', 'tr_bf_relax', { ...vars, d: du, x: du + e.w, y: show(dv) });
        changed = true;
        t.edges[k] = 'kept';
        return;
      }
      t.edges[k] = before;
    });
    if (!changed) {
      dist.forEach((d, i) => {
        if (d < Infinity) t.nodes[i] = 'done';
      });
      t.order.push(...via.filter((k) => k >= 0));
      t.push('done', 'tr_bf_done', { r: round, k: dist.filter((d) => d < Infinity).length - 1 });
      return { net, steps: t.steps };
    }
  }
  // Only a loop of negative total keeps lowering costs past V passes.
  t.push('done', 'tr_bf_cycle');
  return { net, steps: t.steps };
}

/**
 * Cycle detection by depth-first search. A node is new, on the current path (grey) or finished (black). An arrow
 * to a new node goes deeper; an arrow to a finished node cannot close a loop; an arrow back to a node still on the
 * path closes one, and the path from that node to here is the cycle. Labels: ● on the path, ✓ finished.
 */
export function findCycle(net: Net): NetTrace {
  const t = new Recorder(net);
  const n = net.pos.length;
  const path: number[] = [];
  t.push('start', 'tr_cy_start');
  const visit = (u: number): number[] | null => {
    t.nodes[u] = 'active';
    t.labels[u] = '●';
    path.push(u);
    t.push('take', 'tr_cy_enter', { u: name(u), path: path.map(name).join(' → ') });
    for (let k = 0; k < net.edges.length; k++) {
      const e = net.edges[k];
      if (!e || e.u !== u) continue;
      const vars = { u: name(u), v: name(e.v) };
      t.edges[k] = 'active';
      if (t.nodes[e.v] === 'idle') {
        t.push('edge', 'tr_cy_tree', vars);
        t.edges[k] = 'kept';
        const found = visit(e.v);
        if (found) return found;
      } else if (t.nodes[e.v] === 'done') {
        t.push('skip', 'tr_cy_finished', vars);
        t.edges[k] = 'dropped';
      } else {
        const cycle = path.slice(path.indexOf(e.v));
        // Light only the loop: its tree edges along the path, and the arrow that closes it.
        const on = new Set<number>([k]);
        cycle.forEach((a, i) => {
          const b = cycle[i + 1];
          if (b !== undefined) on.add(net.edges.findIndex((x, j) => x.u === a && x.v === b && t.edges[j] === 'kept'));
        });
        net.edges.forEach((_, j) => (t.edges[j] = on.has(j) ? 'kept' : 'idle'));
        t.nodes.forEach((_, i) => (t.nodes[i] = cycle.includes(i) ? 'active' : 'idle'));
        t.order.push(...cycle);
        t.push('done', 'tr_cy_found', { ...vars, cycle: [...cycle, e.v].map(name).join(' → ') });
        return cycle;
      }
    }
    t.nodes[u] = 'done';
    t.labels[u] = '✓';
    path.pop();
    t.push('update', 'tr_cy_leave', { u: name(u) });
    return null;
  };
  for (let s = 0; s < n; s++) {
    if (t.nodes[s] === 'idle' && visit(s)) return { net, steps: t.steps };
  }
  t.push('done', 'tr_cy_none', { n });
  return { net, steps: t.steps };
}

/**
 * Strongly connected components by Kosaraju. Pass 1: depth-first along the arrows, numbering each node when it
 * finishes. Pass 2: take nodes from the last finished down, and walk the arrows backwards from each one not yet
 * placed: every node reached that way, and still free, is in its component. Labels: the finish number in pass 1,
 * then the component number.
 */
export function kosaraju(net: Net): NetTrace {
  const t = new Recorder(net);
  const n = net.pos.length;
  t.push('start', 'tr_scc_start');
  const finished: number[] = [];
  const visit = (u: number): void => {
    t.nodes[u] = 'active';
    t.push('take', 'tr_scc_enter', { u: name(u) });
    net.edges.forEach((e, k) => {
      if (e.u !== u || t.nodes[e.v] !== 'idle') return;
      t.edges[k] = 'active';
      t.push('edge', 'tr_scc_go', { u: name(u), v: name(e.v) });
      t.edges[k] = 'idle';
      visit(e.v);
    });
    t.nodes[u] = 'done';
    finished.push(u);
    t.labels[u] = String(finished.length);
    t.push('update', 'tr_scc_finish', { u: name(u), k: finished.length });
  };
  for (let s = 0; s < n; s++) if (t.nodes[s] === 'idle') visit(s);
  // Pass 2 on the reversed arrows.
  const comp = new Array<number>(n).fill(-1);
  t.nodes.fill('idle');
  t.push('ready', 'tr_scc_pass2', { order: [...finished].reverse().map(name).join(', ') });
  let count = 0;
  const gather = (u: number, c: number): void => {
    comp[u] = c;
    t.nodes[u] = 'active';
    t.labels[u] = String(c + 1);
    net.edges.forEach((e, k) => {
      if (e.v !== u || comp[e.u] !== -1) return;
      t.edges[k] = 'kept';
      t.push('keep', 'tr_scc_back', { u: name(u), v: name(e.u), c: c + 1 });
      gather(e.u, c);
    });
  };
  for (const s of [...finished].reverse()) {
    if (comp[s] !== -1) continue;
    t.labels[s] = String(count + 1);
    t.push('take', 'tr_scc_root', { u: name(s), c: count + 1 });
    gather(s, count);
    const members = comp.flatMap((c, i) => (c === count ? [i] : []));
    for (const m of members) t.nodes[m] = 'done';
    t.order.push(members.length);
    t.push('done', 'tr_scc_comp', { c: count + 1, nodes: members.map(name).join(', '), k: members.length });
    count++;
  }
  t.total = count;
  // Arrows between components stay grey; arrows inside one are green.
  net.edges.forEach((e, k) => (t.edges[k] = comp[e.u] === comp[e.v] ? 'kept' : 'dropped'));
  t.push('done', 'tr_scc_done', { k: count });
  return { net, steps: t.steps };
}

/**
 * Maximum flow from A to the last node by Edmonds-Karp: repeatedly find the shortest path (fewest edges) that
 * can still carry more, along edges with room left or backwards along edges that already carry flow, and push
 * as much as its tightest edge allows. When no path is left, the nodes still reachable from A mark a minimum cut.
 * Capacities are the graph's weights shifted to 1..9. Edges show flow / capacity.
 */
export function edmondsKarp(input: Net): NetTrace {
  const net: Net = { ...input, edges: input.edges.map((e) => ({ ...e, w: Math.max(1, e.w + 3) })) };
  const t = new Recorder(net);
  const n = net.pos.length;
  const s = 0;
  const sink = n - 1;
  const flow = net.edges.map(() => 0);
  const text = (): void => {
    t.edgeText = net.edges.map((e, k) => `${flow[k] ?? 0}/${e.w}`);
  };
  const paint = (): void => {
    net.edges.forEach((_, k) => (t.edges[k] = (flow[k] ?? 0) > 0 ? 'kept' : 'idle'));
  };
  text();
  t.nodes[s] = 'ready';
  t.nodes[sink] = 'ready';
  t.push('start', 'tr_mf_start', { s: name(s), t: name(sink) });
  const reachable = (): { seen: boolean[]; via: [number, 1 | -1][] } => {
    const seen = new Array<boolean>(n).fill(false);
    const via: [number, 1 | -1][] = new Array(n).fill([-1, 1]);
    seen[s] = true;
    const queue = [s];
    while (queue.length) {
      const x = queue.shift() ?? s;
      net.edges.forEach((e, k) => {
        if (e.u === x && !seen[e.v] && (flow[k] ?? 0) < e.w) {
          seen[e.v] = true;
          via[e.v] = [k, 1];
          queue.push(e.v);
        } else if (e.v === x && !seen[e.u] && (flow[k] ?? 0) > 0) {
          seen[e.u] = true;
          via[e.u] = [k, -1];
          queue.push(e.u);
        }
      });
    }
    return { seen, via };
  };
  for (;;) {
    const { seen, via } = reachable();
    if (!seen[sink]) {
      // The cut: edges from the reachable side to the other, every one of them full.
      t.nodes.forEach((_, i) => (t.nodes[i] = seen[i] ? 'done' : 'idle'));
      const cut = net.edges.flatMap((e, k) => (seen[e.u] && !seen[e.v] ? [k] : []));
      net.edges.forEach((_, k) => (t.edges[k] = cut.includes(k) ? 'active' : (flow[k] ?? 0) > 0 ? 'kept' : 'dropped'));
      t.push('done', 'tr_mf_done', {
        f: t.total,
        cut: cut.map((k) => `${name(net.edges[k]?.u ?? 0)}→${name(net.edges[k]?.v ?? 0)}`).join(', ') || '–',
      });
      return { net, steps: t.steps };
    }
    // Walk the path back from the sink and find its tightest edge.
    const path: [number, 1 | -1][] = [];
    for (let x = sink; x !== s; ) {
      const [k, dir] = via[x] ?? [-1, 1];
      const e = net.edges[k];
      if (!e) break;
      path.unshift([k, dir]);
      x = dir === 1 ? e.u : e.v;
    }
    const room = path.map(([k, dir]) => (dir === 1 ? (net.edges[k]?.w ?? 0) - (flow[k] ?? 0) : (flow[k] ?? 0)));
    const b = Math.min(...room);
    paint();
    for (const [k] of path) t.edges[k] = 'active';
    const nodes = [s, ...path.map(([k, dir]) => (dir === 1 ? (net.edges[k]?.v ?? 0) : (net.edges[k]?.u ?? 0)))];
    t.round++;
    const back = path.some(([, dir]) => dir === -1);
    t.push('take', back ? 'tr_mf_path_back' : 'tr_mf_path', { path: nodes.map(name).join(' → '), b });
    for (const [k, dir] of path) flow[k] = (flow[k] ?? 0) + dir * b;
    t.total += b;
    text();
    paint();
    t.push('update', 'tr_mf_push', { b, f: t.total });
  }
}

/** The topics this module draws, in learning order. */
export const NETWORK_ALGOS = {
  topo: { directed: true, run: topoSort },
  kruskal: { directed: false, run: kruskal },
  prim: { directed: false, run: prim },
  bellman: { directed: true, signed: true, run: bellmanFord },
  cycle: { directed: true, cyclic: true, run: findCycle },
  scc: { directed: true, cyclic: 2, run: kosaraju },
  flow: { directed: true, signed: true, run: edmondsKarp },
} as const;
export type NetworkId = keyof typeof NETWORK_ALGOS;
