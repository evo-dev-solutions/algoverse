// Graph search on a small grid of cells. Walls cannot be entered; entering a cell costs its weight.
import { mulberry32 } from './rng';

export interface Grid {
  w: number;
  h: number;
  /** Cost of entering each cell (1 to 9). */
  cost: number[];
  wall: boolean[];
  start: number;
  goal: number;
}

export function makeGrid(w: number, h: number, seed: number, wallShare = 0.22): Grid {
  const rnd = mulberry32(seed);
  const n = w * h;
  const cost: number[] = [];
  const wall: boolean[] = [];
  for (let i = 0; i < n; i++) {
    cost.push(1 + Math.floor(rnd() * 9));
    wall.push(rnd() < wallShare);
  }
  const start = 0;
  const goal = n - 1;
  wall[start] = false;
  wall[goal] = false;
  return { w, h, cost, wall, start, goal };
}

export function neighbours(g: Grid, v: number): number[] {
  const x = v % g.w;
  const y = Math.floor(v / g.w);
  const out: number[] = [];
  if (x > 0) out.push(v - 1);
  if (x < g.w - 1) out.push(v + 1);
  if (y > 0) out.push(v - g.w);
  if (y < g.h - 1) out.push(v + g.w);
  return out.filter((u) => !g.wall[u]);
}

export interface GraphStep {
  /** The cell being visited in this step, or null before the first visit. */
  current: number | null;
  visited: number[];
  frontier: number[];
  /** Best known distance per cell (hops for breadth-first and depth-first, cost for Dijkstra), or null. */
  dist: Array<number | null>;
  path: number[];
  action: 'start' | 'visit' | 'found' | 'none';
}

export interface GraphTrace {
  steps: GraphStep[];
  /** Cells from start to goal, or an empty list. */
  path: number[];
  /** Sum of the costs of the cells on the path (the start is free), or null when there is no path. */
  cost: number | null;
  visits: number;
}

export type GraphMode = 'bfs' | 'dfs' | 'dijkstra' | 'astar';

/** A*'s estimate of the cost left: steps to the goal ignoring walls, each costing at least 1, so never too high. */
export function estimate(g: Grid, v: number): number {
  return Math.abs((v % g.w) - (g.goal % g.w)) + Math.abs(Math.floor(v / g.w) - Math.floor(g.goal / g.w));
}

function pathTo(parent: number[], start: number, goal: number): number[] {
  const path: number[] = [];
  let v = goal;
  while (v !== -1) {
    path.push(v);
    if (v === start) break;
    v = parent[v] ?? -1;
  }
  return path[path.length - 1] === start ? path.reverse() : [];
}

export function search(g: Grid, mode: GraphMode): GraphTrace {
  const n = g.w * g.h;
  const dist: Array<number | null> = Array.from({ length: n }, () => null);
  const parent: number[] = Array.from({ length: n }, () => -1);
  const seen: boolean[] = Array.from({ length: n }, () => false);
  const frontier: number[] = [g.start];
  const visited: number[] = [];
  const steps: GraphStep[] = [];
  dist[g.start] = 0;

  const snap = (current: number | null, action: GraphStep['action'], path: number[] = []): void => {
    steps.push({ current, visited: [...visited], frontier: [...frontier], dist: [...dist], path, action });
  };
  snap(null, 'start');

  while (frontier.length > 0) {
    let idx = 0;
    if (mode === 'dfs') idx = frontier.length - 1;
    if (mode === 'dijkstra' || mode === 'astar') {
      // Dijkstra takes the smallest cost so far; A* adds the estimate of what is left.
      const key = (c: number): number => (dist[c] ?? Infinity) + (mode === 'astar' ? estimate(g, c) : 0);
      for (let i = 1; i < frontier.length; i++) {
        if (key(frontier[i] ?? 0) < key(frontier[idx] ?? 0)) idx = i;
      }
    }
    const v = frontier.splice(idx, 1)[0] ?? -1;
    if (seen[v]) continue;
    seen[v] = true;
    visited.push(v);
    if (v === g.goal) {
      const path = pathTo(parent, g.start, g.goal);
      snap(v, 'found', path);
      return finish(g, steps, path, visited.length);
    }
    snap(v, 'visit');
    for (const u of neighbours(g, v)) {
      if (seen[u]) continue;
      const weighted = mode === 'dijkstra' || mode === 'astar';
      const step = weighted ? (g.cost[u] ?? 1) : 1;
      const candidate = (dist[v] ?? 0) + step;
      const known = dist[u] ?? null;
      if (known === null || (weighted && candidate < known)) {
        dist[u] = candidate;
        parent[u] = v;
        if (!frontier.includes(u)) frontier.push(u);
      }
    }
  }
  snap(null, 'none');
  return finish(g, steps, [], visited.length);
}

function finish(g: Grid, steps: GraphStep[], path: number[], visits: number): GraphTrace {
  const cost = path.length > 0 ? path.slice(1).reduce((sum, c) => sum + (g.cost[c] ?? 0), 0) : null;
  return { steps, path, cost, visits };
}

export const bfs = (g: Grid): GraphTrace => search(g, 'bfs');
export const dfs = (g: Grid): GraphTrace => search(g, 'dfs');
export const dijkstra = (g: Grid): GraphTrace => search(g, 'dijkstra');

export const astar = (g: Grid): GraphTrace => search(g, 'astar');

export const GRAPHS = { bfs, dfs, dijkstra, astar } as const;
