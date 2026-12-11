import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bellmanFord,
  edmondsKarp,
  findCycle,
  kosaraju,
  kruskal,
  makeNet,
  prim,
  topoSort,
  type Edge,
  type NetTrace,
} from '../../src/network';
import { TRACE_STRINGS, format } from '../../src/trace-text';

const N = 7;

/** True when these edges connect all N nodes without a loop. */
function spans(edges: readonly Edge[]): boolean {
  if (edges.length !== N - 1) return false;
  const parent = Array.from({ length: N }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : find(parent[x] ?? x));
  for (const e of edges) {
    const a = find(e.u);
    const b = find(e.v);
    if (a === b) return false;
    parent[a] = b;
  }
  return true;
}

/** The lightest spanning tree, by trying every set of N - 1 edges. */
function bruteMst(edges: readonly Edge[]): number {
  let best = Infinity;
  const pick = (from: number, chosen: Edge[]): void => {
    if (chosen.length === N - 1) {
      if (spans(chosen))
        best = Math.min(
          best,
          chosen.reduce((s, e) => s + e.w, 0),
        );
      return;
    }
    for (let i = from; i < edges.length; i++) {
      const e = edges[i];
      if (!e) continue;
      chosen.push(e);
      pick(i + 1, chosen);
      chosen.pop();
    }
  };
  pick(0, []);
  return best;
}

function captions(trace: NetTrace): void {
  for (const s of trace.steps) {
    assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message);
    assert.doesNotMatch(format(TRACE_STRINGS.fr[s.say.key], s.say.vars), /\{\w+\}/);
  }
}

test('generated graphs are reproducible and connected', () => {
  assert.deepEqual(makeNet(4, false), makeNet(4, false));
  for (let seed = 1; seed <= 60; seed++) {
    const net = makeNet(seed, false);
    assert.ok(bruteMst(net.edges) < Infinity, `seed ${seed} is connected`);
    for (const e of net.edges) assert.ok(e.w >= 1 && e.w <= 9);
  }
});

test('Kruskal and Prim both find a spanning tree of the lightest possible weight', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const net = makeNet(seed, false);
    const best = bruteMst(net.edges);
    for (const [label, trace] of [
      ['kruskal', kruskal(net)],
      ['prim', prim(net)],
    ] as const) {
      const last = trace.steps.at(-1);
      assert.ok(last);
      const kept = last.order.map((k) => net.edges[k]).filter((e): e is Edge => e !== undefined);
      assert.ok(spans(kept), `${label} seed ${seed}: the kept edges span every node without a loop`);
      assert.equal(last.total, best, `${label} seed ${seed}: total weight`);
      assert.equal(
        last.edges.filter((s) => s === 'kept').length,
        N - 1,
        `${label} seed ${seed}: the drawing marks exactly the kept edges`,
      );
      captions(trace);
    }
  }
});

test('Kruskal skips exactly the edges that would close a loop', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const { steps } = kruskal(makeNet(seed, false));
    for (const s of steps.filter((x) => x.action === 'skip')) {
      const u = String(s.say.vars['u']);
      const v = String(s.say.vars['v']);
      const group = (n: string): string | null => s.labels[n.charCodeAt(0) - 65] ?? null;
      assert.equal(group(u), group(v), `seed ${seed}: ${u} and ${v} were already in one group`);
    }
  }
});

test('topological sort lists every node once, each after every node pointing to it', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const net = makeNet(seed, true);
    const trace = topoSort(net);
    const order = trace.steps.at(-1)?.order ?? [];
    assert.deepEqual(
      [...order].sort(),
      Array.from({ length: N }, (_, i) => i),
      `seed ${seed}: every node once`,
    );
    for (const e of net.edges) {
      assert.ok(order.indexOf(e.u) < order.indexOf(e.v), `seed ${seed}: ${e.u} comes before ${e.v}`);
    }
    captions(trace);
  }
});

/** Cheapest costs from node 0 by Floyd-Warshall, a different method that also allows negative weights. */
function floydFrom0(edges: readonly Edge[]): number[] {
  const d = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => (i === j ? 0 : Infinity)));
  for (const e of edges) d[e.u]![e.v] = Math.min(d[e.u]![e.v]!, e.w);
  for (let k = 0; k < N; k++)
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) d[i]![j] = Math.min(d[i]![j]!, d[i]![k]! + d[k]![j]!);
  return d[0]!;
}

test('Bellman-Ford finds the cheapest cost from A to every node, negative weights included', () => {
  let negatives = 0;
  let laterPassHelps = 0;
  for (let seed = 1; seed <= 80; seed++) {
    const net = makeNet(seed, true, true);
    negatives += net.edges.filter((e) => e.w < 0).length;
    for (const e of net.edges) assert.ok(e.w >= -2 && e.w <= 6);
    const trace = bellmanFord(net);
    const last = trace.steps.at(-1);
    assert.ok(last);
    assert.equal(last.say.key, 'tr_bf_done', `seed ${seed}: a graph without loops always settles`);
    const got = last.labels.map((l) => (l === '∞' ? Infinity : Number(l)));
    assert.deepEqual(got, floydFrom0(net.edges), `seed ${seed}`);
    // The kept edges form the tree of cheapest paths: each reached node but A has exactly one, and it matches.
    for (const k of last.order) {
      const e = net.edges[k];
      assert.ok(e);
      assert.equal((got[e.u] ?? 0) + e.w, got[e.v], `seed ${seed}: kept edge ${k} gives its node's cost`);
    }
    assert.equal(last.order.length, got.filter((d) => d < Infinity).length - 1, `seed ${seed}: one edge per node`);
    assert.equal(last.edges.filter((s) => s === 'kept').length, last.order.length, `seed ${seed}: drawing`);
    if (trace.steps.some((s) => s.action === 'update' && s.round > 1)) laterPassHelps++;
    captions(trace);
  }
  assert.ok(negatives > 40, 'the demo graphs do have negative edges');
  assert.ok(laterPassHelps > 0, 'some graphs need a second pass, so the passes are worth showing');
});

test('cycle detection returns a real loop exactly when the topological sort cannot order every node', () => {
  let loops = 0;
  for (let seed = 1; seed <= 80; seed++) {
    const net = makeNet(seed, true, false, true);
    const n = net.pos.length;
    const trace = findCycle(net);
    const last = trace.steps.at(-1);
    const cycle = last?.order ?? [];
    const sortable = topoSort(net).steps.at(-1)?.order.length === n;
    assert.equal(cycle.length === 0, sortable, `seed ${seed}`);
    if (cycle.length > 0) {
      loops++;
      assert.equal(last?.say.key, 'tr_cy_found');
      assert.equal(new Set(cycle).size, cycle.length, 'no node twice');
      cycle.forEach((a, i) => {
        const b = cycle[(i + 1) % cycle.length];
        assert.ok(
          net.edges.some((e) => e.u === a && e.v === b),
          `seed ${seed}: arrow ${a} → ${b}`,
        );
      });
      // The loop's arrows, and only those, are lit at the end.
      assert.equal(last?.edges.filter((e) => e === 'kept').length, cycle.length, `seed ${seed}`);
    } else {
      assert.equal(last?.say.key, 'tr_cy_none');
      assert.ok(last?.nodes.every((st) => st === 'done'));
    }
  }
  assert.ok(loops > 20 && loops < 70, `both outcomes are common (${loops} loops in 80)`);
  // Without the option the graphs stay acyclic, as the topological sort needs.
  for (let seed = 1; seed <= 40; seed++) assert.equal(findCycle(makeNet(seed, true)).steps.at(-1)?.order.length, 0);
});

test('Kosaraju groups exactly the nodes that reach each other both ways', () => {
  let several = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const net = makeNet(seed, true, false, 2);
    const n = net.pos.length;
    const reach = Array.from({ length: n }, (_, s) => {
      const seen = new Set([s]);
      const todo = [s];
      while (todo.length) {
        const x = todo.pop() ?? s;
        for (const e of net.edges) {
          if (e.u !== x || seen.has(e.v)) continue;
          seen.add(e.v);
          todo.push(e.v);
        }
      }
      return seen;
    });
    const labels = kosaraju(net).steps.at(-1)?.labels ?? [];
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        const both = (reach[a]?.has(b) ?? false) && (reach[b]?.has(a) ?? false);
        assert.equal(labels[a] === labels[b], both, `seed ${seed}: ${a} and ${b}`);
      }
    }
    if (new Set(labels).size < n) several++;
  }
  assert.ok(several > 40, `most graphs have a component bigger than one node (${several})`);
});

test('Edmonds-Karp sends a valid flow whose value equals the capacity of a cut, so it is maximum', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const trace = edmondsKarp(makeNet(seed, true, true));
    const { net } = trace;
    const n = net.pos.length;
    const last = trace.steps.at(-1);
    const flow = (last?.edgeText ?? []).map((txt) => Number(txt.split('/')[0]));
    net.edges.forEach((e, k) =>
      assert.ok((flow[k] ?? 0) >= 0 && (flow[k] ?? 0) <= e.w, `seed ${seed}: edge ${k} within capacity`),
    );
    for (let x = 1; x < n - 1; x++) {
      const inflow = net.edges.reduce((s, e, k) => s + (e.v === x ? (flow[k] ?? 0) : 0), 0);
      const outflow = net.edges.reduce((s, e, k) => s + (e.u === x ? (flow[k] ?? 0) : 0), 0);
      assert.equal(inflow, outflow, `seed ${seed}: what enters ${x} leaves it`);
    }
    const out = net.edges.reduce((s, e, k) => s + (e.u === 0 ? (flow[k] ?? 0) : 0) - (e.v === 0 ? (flow[k] ?? 0) : 0), 0);
    assert.equal(out, last?.total, `seed ${seed}: the flow leaving A is the total`);
    // The cut lit at the end: full edges from A's side, and their capacities add up to the flow.
    const cut = net.edges.filter((_, k) => last?.edges[k] === 'active');
    assert.equal(
      cut.reduce((s, e) => s + e.w, 0),
      last?.total,
      `seed ${seed}: max flow = min cut`,
    );
  }
});
