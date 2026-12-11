import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRAPHS, makeGrid, neighbours, type Grid } from '../../src/graphs';

/** Reference: Bellman-Ford over the same rules (entering a cell costs its weight). */
function bellmanFord(g: Grid): number | null {
  const n = g.w * g.h;
  const dist = Array.from({ length: n }, () => Infinity);
  dist[g.start] = 0;
  for (let round = 0; round < n; round++) {
    for (let v = 0; v < n; v++) {
      if (g.wall[v] || !Number.isFinite(dist[v] ?? Infinity)) continue;
      for (const u of neighbours(g, v)) {
        const candidate = (dist[v] ?? 0) + (g.cost[u] ?? 0);
        if (candidate < (dist[u] ?? Infinity)) dist[u] = candidate;
      }
    }
  }
  const d = dist[g.goal] ?? Infinity;
  return Number.isFinite(d) ? d : null;
}

function assertValidPath(g: Grid, path: number[]): void {
  assert.equal(path[0], g.start);
  assert.equal(path.at(-1), g.goal);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1] ?? -1;
    const b = path[i] ?? -1;
    assert.ok(neighbours(g, a).includes(b), `${a} and ${b} are neighbours`);
    assert.equal(g.wall[b], false, `${b} is not a wall`);
  }
}

test('grids are reproducible from the seed and keep start and goal open', () => {
  const a = makeGrid(9, 6, 11);
  const b = makeGrid(9, 6, 11);
  assert.deepEqual(a, b);
  assert.equal(a.wall[a.start], false);
  assert.equal(a.wall[a.goal], false);
  assert.ok(a.cost.every((c) => c >= 1 && c <= 9));
});

test('Dijkstra cost matches Bellman-Ford on many random grids', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const g = makeGrid(7, 5, seed);
    const trace = GRAPHS.dijkstra(g);
    assert.equal(trace.cost, bellmanFord(g), `seed ${seed}`);
    if (trace.path.length > 0) assertValidPath(g, trace.path);
  }
});

test('breadth-first finds a shortest path in hops on open grids', () => {
  const g = { ...makeGrid(6, 4, 2, 0), cost: Array.from({ length: 24 }, () => 1) };
  const trace = GRAPHS.bfs(g);
  assert.equal(trace.path.length - 1, 5 + 3);
  assertValidPath(g, trace.path);
});

test('breadth-first and depth-first always find a path when Dijkstra does', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = makeGrid(7, 5, seed);
    const reachable = bellmanFord(g) !== null;
    for (const run of [GRAPHS.bfs, GRAPHS.dfs]) {
      const trace = run(g);
      assert.equal(trace.path.length > 0, reachable, `seed ${seed}`);
      if (trace.path.length > 0) assertValidPath(g, trace.path);
    }
  }
});

test('a walled-off goal reports no path', () => {
  const g: Grid = { w: 3, h: 1, cost: [1, 1, 1], wall: [false, true, false], start: 0, goal: 2 };
  for (const run of Object.values(GRAPHS)) {
    const trace = run(g);
    assert.deepEqual(trace.path, []);
    assert.equal(trace.cost, null);
    assert.equal(trace.steps.at(-1)?.action, 'none');
  }
});

test('each trace ends on the found step with the path, and starts with the start step', () => {
  const g = makeGrid(8, 5, 4);
  for (const run of Object.values(GRAPHS)) {
    const trace = run(g);
    assert.equal(trace.steps[0]?.action, 'start');
    const last = trace.steps.at(-1);
    assert.ok(last);
    if (trace.path.length > 0) {
      assert.equal(last.action, 'found');
      assert.deepEqual(last.path, trace.path);
    }
  }
});

test('A* finds a path as cheap as Dijkstra while visiting no more cells', () => {
  let fewer = 0;
  for (let seed = 1; seed <= 80; seed++) {
    const g = makeGrid(12, 8, seed, seed % 4 === 0 ? 0.35 : 0.22);
    const a = GRAPHS.astar(g);
    const d = GRAPHS.dijkstra(g);
    assert.equal(a.cost, d.cost, `seed ${seed}`);
    if (a.path.length > 0) assertValidPath(g, a.path);
    if (d.cost !== null) {
      assert.ok(a.visits <= d.visits, `seed ${seed}: ${a.visits} > ${d.visits}`);
      if (a.visits < d.visits) fewer++;
    }
  }
  assert.ok(fewer > 30, `the estimate saves visits on most grids (${fewer})`);
});
