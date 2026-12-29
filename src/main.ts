// Interface: choose an algorithm, replay its recorded trace forwards or backwards, and read what each step does.
import { applyStatic, detectLang, lang, onLang, setLang, t } from './i18n';
import { SEARCHES, SORTS, type ArrayStep, type Trace } from './sorting';
import type { Vars } from './trace-text';
import { LINEAR_SORTS } from './sorting-linear';
import { compareSorts, movesAt } from './compare';
import { ADVANCED_SEARCHES, BOUNDS } from './search-advanced';
import { PAIR_SEARCHES } from './two-pointers';
import { GRAPHS, makeGrid, type GraphStep, type GraphTrace, type Grid } from './graphs';
import { randomArray } from './rng';
import { parseValues, presetValues, type Preset } from './values';
import { demoCount, runDemo, type DemoKind, type DemoStep } from './structure-demo';
import type { TrieView } from './trie';
import type { BstNode } from './bst';
import {
  CATEGORIES,
  PATHS,
  REQUIRES,
  TOPICS,
  nextTopic,
  searchTopics,
  topic,
  type Category,
  type PathId,
  type Topic,
} from './catalog';
import { forgetCode, loadCode, saveCode } from './prefs';
import { challenge, check, type CaseResult } from './challenges';
import { SANDBOX_DOC } from './sandbox-doc';
import {
  loadExplored,
  loadHistory,
  loadPath,
  loadTheme,
  nextTheme,
  saveExplored,
  saveHistory,
  savePath,
  saveTheme,
  type Theme,
} from './prefs';
import { mastered, recordAnswer, toReview } from './review';
import { KEYED_QUIZZES, nextKeyedQuestion, nextQuestion, record, type Score } from './quiz';
import {
  MAX_WORD,
  WORD_PAIRS,
  cleanWord,
  editDistance,
  coinChange,
  fibonacci,
  floydWarshall,
  knapsack,
  lcs,
  longestIncreasing,
  maxSubarray,
  randomGains,
  randomCoins,
  randomItems,
  randomSequence,
  type Cell,
  type DpStep,
  type DpTrace,
} from './dp';
import { MAX_QUEENS, MIN_QUEENS, queens, type QueensStep, type QueensTrace } from './backtracking';
import { growth, type GrowthStep, type GrowthTrace } from './growth';
import { ufDemo, ufName, type UfStep } from './union-find';
import { fibCalls, type RecStep, type RecTrace } from './recursion';
import { fenwickDemo, low, type FwStep } from './fenwick';
import { bloomDemo, type BlStep } from './bloom';
import { segmentDemo, type SegNode, type SegStep } from './segment-tree';
import {
  DAY,
  GREEDY_ALGOS,
  HUFF_TEXTS,
  MAX_HUFF_TEXT,
  actName,
  huffman,
  makeActivities,
  type GreedyId,
  type GreedyStep,
  type GreedyTrace,
  type HuffNode,
  type HuffStep,
  type HuffTrace,
} from './greedy';
import { KMP_PAIRS, MAX_PATTERN, MAX_TEXT, kmp, type KmpStep, type KmpTrace } from './text-search';
import { NETWORK_ALGOS, makeNet, name, type Net, type NetStep, type NetTrace, type NetworkId } from './network';
import { copyListing, lightStep, showListing, type Lightable } from './code-panel';

type Kind = Category | 'network' | 'forest' | 'sets' | 'calls' | 'fenwick' | 'segment' | 'bloom';

/** Which kind of picture each topic draws, straight from the catalog. */
const KIND: Record<string, Kind> = Object.fromEntries(TOPICS.map((tp) => [tp.id, tp.view ?? tp.category]));

const SORT_ALGOS: Record<string, (input: readonly number[]) => Trace> = { ...SORTS, ...LINEAR_SORTS };

/** The sort racing beside the main view on the compare card, and its trace on the current values. */
/** Floyd-Warshall's graph, drawn beside its table. */
let floydNet: Net | null = null;
let rivalId = '';
let rivalTrace: Trace | null = null;
const SEARCH_ALGOS: Record<string, (input: readonly number[], target: number) => Trace> = {
  ...SEARCHES,
  ...ADVANCED_SEARCHES,
  ...BOUNDS,
  ...PAIR_SEARCHES,
};

const GRID_W = 12;
const GRID_H = 8;
const SPEEDS: Record<string, number> = { slow: 900, normal: 400, fast: 120 };

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing #${id}`);
  return node as T;
};

const $input = (id: string): HTMLInputElement => $<HTMLInputElement>(id);

let algo = 'bubble';
let seed = 1;
let size = 12;
let values: number[] = randomArray(size, seed);
let target = 0;
let grid: Grid = makeGrid(GRID_W, GRID_H, seed);
let arrayTrace: Trace = SORTS.bubble(values);
let graphTrace: GraphTrace = GRAPHS.bfs(grid);
let demoSteps: DemoStep[] = runDemo('stack', values, target);
// The two words of the string tables, shared by both topics so a learner can compare them on the same pair.
let [wordA, wordB] = WORD_PAIRS[0] ?? ['KITTEN', 'SITTING'];
let dpTrace: DpTrace = lcs(wordA, wordB);
let queensN = 4;
let queensTrace: QueensTrace = queens(queensN);
let greedyTrace: GreedyTrace = GREEDY_ALGOS.activity(makeActivities(seed));
let growthTrace: GrowthTrace = growth();
let huffText = HUFF_TEXTS[0] ?? 'ABRACADABRA';
let huffTrace: HuffTrace = huffman(huffText);
let ufSteps: UfStep[] = ufDemo(1);
let fwSteps: FwStep[] = fenwickDemo(1);
let blSteps: BlStep[] = bloomDemo(1);
let segDemo: { nodes: SegNode[]; steps: SegStep[] } = segmentDemo(1);
/** The recursion topic: n, whether results are remembered, and the call tree it builds. */
let recN = 5;
let recMemo = false;
let recTrace: RecTrace = fibCalls(recN, recMemo);
let [kmpText, kmpPattern] = KMP_PAIRS[0] ?? ['ABABDABACDABABCABAB', 'ABABCABAB'];
let kmpTrace: KmpTrace = kmp(kmpText, kmpPattern);
let netTrace: NetTrace = NETWORK_ALGOS.kruskal.run(makeNet(seed, false));
let index = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let interval = SPEEDS['normal'] ?? 400;
const explored: Set<string> = loadExplored();
/** Every topic's recent quiz answers, kept across visits: what the review list is built from. */
let quizHistory = loadHistory();
let theme: Theme = loadTheme();
/** The chosen learning path, or '' to list every topic by category. */
let path = loadPath() as PathId | '';
// Quiz state: the open question, the learner's answer to it (null while unanswered), the score for this topic,
// and whether the last request found nothing to ask.
let question: { at: number; answer: string; options: readonly string[]; vars?: Vars } | null = null;
let answered: string | null = null;
let score: Score = { asked: 0, right: 0 };
let quizEmpty = false;
/** Whether the hint for the open question is shown. */
let hinted = false;

const kind = (): Kind => KIND[algo] ?? 'sort';
const totalSteps = (): number => {
  if (kind() === 'graph') return graphTrace.steps.length;
  if (kind() === 'structure') return demoSteps.length;
  if (kind() === 'dp') return dpTrace.steps.length;
  if (kind() === 'backtrack') return queensTrace.steps.length;
  if (kind() === 'greedy') return greedyTrace.steps.length;
  if (kind() === 'forest') return huffTrace.steps.length;
  if (kind() === 'sets') return ufSteps.length;
  if (kind() === 'calls') return recTrace.steps.length;
  if (kind() === 'fenwick') return fwSteps.length;
  if (kind() === 'bloom') return blSteps.length;
  if (kind() === 'segment') return segDemo.steps.length;
  if (kind() === 'basics') return growthTrace.steps.length;
  if (kind() === 'string') return kmpTrace.steps.length;
  if (kind() === 'network') return netTrace.steps.length;
  return arrayTrace.steps.length;
};

function colors(): Record<
  'fg' | 'muted' | 'accent' | 'ok' | 'bad' | 'line' | 'card' | 'bg' | 'bar' | 'stage' | 'font' | 'mono',
  string
> {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string): string => css.getPropertyValue(n).trim();
  return {
    fg: v('--fg'),
    muted: v('--muted'),
    stage: v('--stage'),
    accent: v('--accent'),
    ok: v('--ok'),
    bad: v('--bad'),
    line: v('--line'),
    card: v('--card'),
    bg: v('--bg'),
    bar: v('--bar'),
    font: v('--font'),
    mono: v('--mono'),
  };
}

function fit(c: HTMLCanvasElement): [CanvasRenderingContext2D | null, number, number] {
  const dpr = devicePixelRatio || 1;
  const w = c.clientWidth || 600;
  const h = c.clientHeight || 320;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  const ctx = c.getContext('2d');
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx?.clearRect(0, 0, w, h);
  return [ctx, w, h];
}

/** A step being animated in: the step it comes from and the progress, 0 to 1. */
interface Tween {
  from: ArrayStep;
  p: number;
}

function drawBars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: ArrayStep,
  c: ReturnType<typeof colors>,
  tween?: Tween,
): void {
  const n = step.values.length;
  if (n === 0) return;
  const max = Math.max(1, ...step.values, ...(tween ? tween.from.values : []));
  const slot = w / n;
  const top = 26; // room above the tallest bar for its value
  const settled = new Set(step.settled);
  const active = new Set(step.active);
  const e = tween ? 1 - (1 - tween.p) ** 3 : 1; // ease-out cubic
  // A swap: the two bars trade places along a low arc, so the eye can follow each value to its new place.
  const swap = tween && step.action === 'swap' && step.active.length === 2 ? step.active : null;
  const labels = n <= 24;
  ctx.font = `600 ${Math.max(10, Math.min(13, slot * 0.5))}px ${c.mono}`;
  ctx.textAlign = 'center';
  step.values.forEach((v, i) => {
    let x = i * slot;
    let lift = 0;
    let shown = v;
    if (swap) {
      const [a = -1, b = -1] = swap;
      if (i === a || i === b) {
        const other = i === a ? b : a;
        x = (other + (i - other) * e) * slot;
        lift = Math.sin(Math.PI * e) * Math.min(18, h * 0.06);
      }
    } else if (tween && step.action === 'write' && active.has(i)) {
      // A write: the bar grows or shrinks from the value it replaced.
      const old = tween.from.values[i] ?? v;
      shown = old + (v - old) * e;
    }
    const bh = Math.max(4, (shown / max) * (h - top));
    const bx = x + slot * 0.12;
    const bw = slot * 0.76;
    const by = h - bh - lift;
    ctx.fillStyle = active.has(i) ? c.accent : settled.has(i) ? c.ok : c.bar;
    const r = Math.min(6, bw / 3);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(bx, by, bw, bh, [r, r, 2, 2]);
    else ctx.rect(bx, by, bw, bh);
    ctx.fill();
    if (labels) {
      ctx.fillStyle = active.has(i) ? c.accent : c.fg;
      ctx.fillText(String(v), x + slot / 2, by - 6 < 12 ? by + 14 : by - 6);
    }
  });
  // The two-pointer target is a sum and the window's a width, not values to find, so no line marks them.
  if (kind() === 'search' && targetKind(algo) === 'target') {
    const y = h - (target / max) * (h - top);
    ctx.strokeStyle = c.fg;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, step: GraphStep, c: ReturnType<typeof colors>): void {
  const cell = Math.min(w / grid.w, h / grid.h);
  const ox = (w - cell * grid.w) / 2;
  const oy = (h - cell * grid.h) / 2;
  const visited = new Set(step.visited);
  const frontier = new Set(step.frontier);
  const path = new Set(step.path);
  for (let v = 0; v < grid.w * grid.h; v++) {
    const x = ox + (v % grid.w) * cell;
    const y = oy + Math.floor(v / grid.w) * cell;
    ctx.fillStyle = grid.wall[v] ? c.fg : c.card;
    ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    if (!grid.wall[v]) {
      if (visited.has(v)) {
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = c.muted;
        ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      }
      if (frontier.has(v)) {
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = c.accent;
        ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      }
      ctx.globalAlpha = 1;
      if (path.has(v)) {
        ctx.fillStyle = c.ok;
        ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
      }
      ctx.fillStyle = c.muted;
      ctx.font = `${Math.max(9, cell * 0.28)}px ${c.font}`;
      ctx.textAlign = 'right';
      ctx.fillText(String(grid.cost[v] ?? ''), x + cell - 4, y + cell - 4);
    }
    if (v === step.current) {
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 3, y + 3, cell - 6, cell - 6);
      ctx.lineWidth = 1;
    }
  }
  ctx.fillStyle = c.fg;
  ctx.font = `bold ${Math.max(11, cell * 0.36)}px ${c.font}`;
  ctx.textAlign = 'left';
  ctx.fillText('S', ox + 6, oy + cell * 0.45);
  ctx.textAlign = 'right';
  ctx.fillText('G', ox + cell * grid.w - 6, oy + cell * grid.h - cell * 0.5);
}

/** Draws one step of a scripted structure run. Pointer labels show TOP, FRONT, REAR or HEAD. */
function drawStructure(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: DemoStep,
  which: DemoKind,
  c: ReturnType<typeof colors>,
): void {
  ctx.font = `14px ${c.font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const box = (x: number, y: number, bw: number, bh: number, label: string, lit: boolean): void => {
    ctx.fillStyle = lit ? c.accent : c.card;
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeRect(x, y, bw, bh);
    ctx.fillStyle = lit ? c.bg : c.fg;
    ctx.fillText(label, x + bw / 2, y + bh / 2);
  };
  const tag = (x: number, y: number, text: string): void => {
    ctx.fillStyle = c.muted;
    ctx.fillText(text, x, y);
  };
  // A tree node: a filled circle with its value, lit when it is the node the step is about.
  const node = (x: number, y: number, r: number, label: string, lit: boolean): void => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = lit ? c.accent : c.card;
    ctx.fill();
    ctx.strokeStyle = lit ? c.accent : c.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = `700 ${Math.round(Math.max(11, Math.min(16, r * 0.62)))}px ${c.mono}`;
    ctx.fillStyle = lit ? c.bg : c.fg;
    ctx.fillText(label, x, y + 0.5);
  };
  const edge = (a: { x: number; y: number }, b: { x: number; y: number }): void => {
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  };

  if (which === 'hash' && step.buckets) {
    const n = step.buckets.length;
    const colW = w / n;
    step.buckets.forEach((chain, b) => {
      const x = b * colW + colW * 0.12;
      const bw = colW * 0.76;
      box(x, 8, bw, 20, String(b), b === step.bucket);
      chain.forEach((key, k) => box(x, 36 + k * 30, bw, 24, String(key), b === step.bucket));
    });
    return;
  }

  if (which === 'trie') {
    // Leaves sit side by side in alphabetical order; a parent sits above the middle of its children. A double ring
    // marks a node where a word ends; the path in focus is lit from the root down.
    const trie = step.trie;
    if (!trie) return;
    type Placed = { n: TrieView; x: number; d: number; p: string };
    const all: Placed[] = [];
    const links: [Placed, Placed][] = [];
    let leaves = 0;
    let depth = 0;
    const place = (n: TrieView, d: number, p: string): Placed => {
      depth = Math.max(depth, d);
      const kids = n.kids.map((k) => place(k, d + 1, p + k.ch));
      const x = kids.length ? ((kids[0]?.x ?? 0) + (kids.at(-1)?.x ?? 0)) / 2 : leaves++;
      const me = { n, x, d, p };
      for (const k of kids) links.push([me, k]);
      all.push(me);
      return me;
    };
    place(trie, 0, '');
    const r = Math.max(10, Math.min(20, (w / (leaves + 1)) * 0.36, (h / (depth + 2)) * 0.3));
    const gap = depth > 0 ? Math.min(80, (h - 2 * (r + 14)) / depth) : 0;
    const y0 = (h - gap * depth) / 2;
    const at = (q: Placed): { x: number; y: number } => ({
      x: ((q.x + 1) * w) / (Math.max(1, leaves) + 1),
      y: y0 + q.d * gap,
    });
    const focus = step.prefix;
    const onPath = (p: string): boolean => focus !== null && focus.startsWith(p);
    for (const [a, b] of links) {
      edge(at(a), at(b));
      if (onPath(b.p)) {
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(at(a).x, at(a).y);
        ctx.lineTo(at(b).x, at(b).y);
        ctx.stroke();
      }
    }
    for (const q of all) {
      const { x, y } = at(q);
      node(x, y, r, q.d === 0 ? '·' : q.n.ch, q.p === focus);
      if (q.n.end) {
        ctx.beginPath();
        ctx.arc(x, y, r + 4, 0, Math.PI * 2);
        ctx.strokeStyle = c.ok;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (onPath(q.p) && q.p !== focus) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    return;
  }

  if (which === 'bst' || which === 'avl') {
    // Each node sits at its in-order position (x) and its depth (y), so the drawing reads left to right as sorted.
    const placed = new Map<BstNode, { i: number; d: number }>();
    const edges: [BstNode, BstNode][] = [];
    let order = 0;
    let depth = 0;
    const walk = (n: BstNode | null, d: number): void => {
      if (n === null) return;
      depth = Math.max(depth, d);
      if (n.left) edges.push([n, n.left]);
      walk(n.left, d + 1);
      placed.set(n, { i: order++, d });
      if (n.right) edges.push([n, n.right]);
      walk(n.right, d + 1);
    };
    walk(step.tree, 0);
    if (placed.size === 0) {
      tag(w / 2, h / 2, t('tr_empty'));
      return;
    }
    // Nodes as large as the width allows; levels spread over the canvas height, centred when the tree is shallow.
    const r = Math.max(10, Math.min(26, (w / (placed.size + 1)) * 0.42));
    const gap = depth > 0 ? Math.min(110, (h - 2 * (r + 16)) / depth) : 0;
    const y0 = (h - gap * depth) / 2;
    const pos = (n: BstNode): { x: number; y: number } => {
      const p = placed.get(n) ?? { i: 0, d: 0 };
      return { x: ((p.i + 1) * w) / (placed.size + 1), y: y0 + p.d * gap };
    };
    for (const [a, b] of edges) edge(pos(a), pos(b));
    for (const n of placed.keys()) {
      const q = pos(n);
      node(q.x, q.y, r, String(n.value), n.value === step.focus);
    }
    return;
  }

  if (which === 'open') {
    // One row of slots. A tombstone keeps its old key, shown faded and crossed out.
    const slots = step.items;
    const n = slots.length;
    const sw = Math.min(70, (w - 20) / Math.max(1, n));
    const x0 = w / 2 - (sw * n) / 2;
    const y = h / 2 - 22;
    slots.forEach((v, i) => {
      const x = x0 + i * sw;
      const dead = step.dead?.[i] === true;
      box(x, y, sw - 4, 44, v === null || dead ? '' : String(v), step.active.includes(i));
      tag(x + (sw - 4) / 2, y - 14, String(i));
      if (dead) {
        tag(x + (sw - 4) / 2, y + 22, String(v));
        ctx.strokeStyle = c.muted;
        ctx.beginPath();
        ctx.moveTo(x + 4, y + 4);
        ctx.lineTo(x + sw - 8, y + 40);
        ctx.stroke();
        tag(x + (sw - 4) / 2, y + 62, '†');
      }
    });
    return;
  }

  const items = step.items;
  if (which === 'pq') {
    const n = items.length;
    if (n === 0) tag(w / 2, h / 2, t('tr_empty'));
    const levels = Math.floor(Math.log2(Math.max(1, n))) + 1;
    const r = Math.max(10, Math.min(26, (w / 2 ** (levels - 1)) * 0.36));
    const gap = levels > 1 ? Math.min(110, (h - 2 * (r + 16)) / (levels - 1)) : 0;
    const y0 = (h - gap * (levels - 1)) / 2;
    const at = (i: number): { x: number; y: number } => {
      const level = Math.floor(Math.log2(i + 1));
      const k = i - (2 ** level - 1);
      return { x: ((k + 0.5) * w) / 2 ** level, y: y0 + level * gap };
    };
    for (let i = 1; i < n; i++) edge(at((i - 1) >> 1), at(i));
    items.forEach((v, i) => {
      const q = at(i);
      node(q.x, q.y, r, String(v), step.active.includes(i));
    });
    return;
  }

  if (which === 'stack') {
    const bw = Math.min(160, w * 0.3);
    const bh = 30;
    const x = w / 2 - bw / 2;
    if (items.length === 0) tag(w / 2, h / 2, t('tr_empty'));
    items.forEach((v, i) => {
      const y = h - 16 - (i + 1) * (bh + 4);
      box(x, y, bw, bh, v === null ? '' : String(v), step.active.includes(i));
      if (step.pointers.TOP === i) tag(x + bw + 34, y + bh / 2, 'TOP ←');
    });
    return;
  }

  if (which === 'queue' || which === 'deque') {
    const back = which === 'deque' ? 'BACK' : 'REAR';
    const n = items.length;
    const sw = Math.min(90, (w - 20) / Math.max(1, n));
    const x0 = w / 2 - (sw * n) / 2;
    const y = h / 2 - 20;
    items.forEach((v, i) => {
      const x = x0 + i * sw;
      box(x, y, sw - 4, 40, v === null ? '' : String(v), step.active.includes(i));
      tag(x + (sw - 4) / 2, y - 14, String(i));
      if (step.pointers.FRONT === i) tag(x + (sw - 4) / 2, y + 60, 'FRONT ↑');
      if (step.pointers[back] === i) tag(x + (sw - 4) / 2, y + 76, `${back} ↑`);
    });
    return;
  }

  // Linked list: nodes in a row with arrows between them.
  const n = items.length;
  const nw = Math.min(80, (w - 80) / Math.max(1, n));
  const x0 = w / 2 - (nw * n) / 2 + 20;
  const y = h / 2 - 20;
  if (n === 0) tag(w / 2, h / 2, t('tr_empty'));
  items.forEach((v, i) => {
    const x = x0 + i * nw;
    if (i < n - 1) {
      ctx.strokeStyle = c.muted;
      ctx.beginPath();
      ctx.moveTo(x + nw - 14, y + 20);
      ctx.lineTo(x + nw + 2, y + 20);
      ctx.stroke();
    }
    box(x, y, nw - 18, 40, v === null ? '' : String(v), step.active.includes(i));
  });
  const head = step.pointers.HEAD;
  if (head !== undefined && head >= 0) tag(x0 + head * nw + (nw - 18) / 2, y - 16, 'HEAD ↓');
}

/**
 * Draws one step of a dynamic-programming table: the row and column labels, the values written so far, the cell
 * being computed, the cells it reads (with arrows showing which way the answer flows) and the traceback.
 */
/** Table values: an unreachable cost reads as ∞, not "Infinity". */
const shownNumber = (v: number): string => (v === Infinity ? '∞' : String(v));

function drawTable(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: DpStep,
  trace: DpTrace,
  c: ReturnType<typeof colors>,
): void {
  const rows = step.table.length;
  const cols = step.table[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return;
  const pad = 10;
  const guess = Math.min(46, (h - pad * 2) / (rows + 1), (w - pad * 2) / (cols + 2));
  const fontPx = Math.max(10, Math.round(guess * 0.38));
  ctx.font = `600 ${fontPx}px ${c.mono}`;
  const labelW = Math.max(...trace.rows.map((r) => ctx.measureText(r).width)) + 16;
  const size = Math.max(14, Math.min(46, (h - pad * 2) / (rows + 1), (w - pad * 2 - labelW) / cols));
  const headW = Math.max(size, labelW);
  const ox = (w - (headW + size * cols)) / 2;
  const oy = (h - size * (rows + 1)) / 2;
  const cx = (col: number): number => ox + headW + col * size;
  const cy = (row: number): number => oy + size + row * size;
  const id = ([r, k]: Cell): number => r * cols + k;
  const reads = new Set(step.reads.map(id));
  const path = new Set(step.path.map(id));
  const picks = new Set(step.picks.map(id));
  const [cr, cc] = step.cell ?? [-1, -1];
  ctx.textBaseline = 'middle';

  // Labels: the letters or capacities along the top, the letters or items down the side. The pair being compared
  // lights up, so the eye goes from the two letters to the cell they decide.
  ctx.textAlign = 'center';
  trace.cols.forEach((label, k) => {
    ctx.fillStyle = k === cc ? c.accent : c.muted;
    ctx.fillText(label, cx(k) + size / 2, oy + size / 2);
  });
  ctx.textAlign = 'right';
  trace.rows.forEach((label, r) => {
    ctx.fillStyle = r === cr ? c.accent : c.muted;
    ctx.fillText(label, ox + headW - 8, cy(r) + size / 2);
  });

  ctx.textAlign = 'center';
  const radius = Math.min(6, size * 0.18);
  step.table.forEach((row, r) =>
    row.forEach((v, k) => {
      const n = r * cols + k;
      const x = cx(k) + 2;
      const y = cy(r) + 2;
      const s = size - 4;
      const current = r === cr && k === cc;
      const pick = picks.has(n);
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, s, s, radius);
      else ctx.rect(x, y, s, s);
      ctx.fillStyle = c.card;
      ctx.fill();
      const tint = (color: string, alpha: number): void => {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.fill();
        ctx.globalAlpha = 1;
      };
      if (path.has(n) && !pick) tint(c.ok, 0.3);
      if (reads.has(n)) tint(c.accent, 0.45);
      if (pick) tint(c.ok, 1);
      if (current) tint(c.accent, 1);
      ctx.lineWidth = 1;
      ctx.strokeStyle = c.line;
      ctx.stroke();
      if (v !== null) {
        ctx.fillStyle = current || pick ? c.bg : c.fg;
        ctx.fillText(shownNumber(v), x + s / 2, y + s / 2 + 1);
      }
    }),
  );

  // Arrows: a fill reads smaller cases (they point at the new cell); the traceback points where it goes next.
  const arrow = ([fr, fk]: Cell, [tr, tk]: Cell): void => {
    const x1 = cx(fk) + size / 2;
    const y1 = cy(fr) + size / 2;
    const x2 = cx(tk) + size / 2;
    const y2 = cy(tr) + size / 2;
    const d = Math.hypot(x2 - x1, y2 - y1);
    if (d === 0) return;
    const ux = (x2 - x1) / d;
    const uy = (y2 - y1) / d;
    const cut = size * 0.3;
    const bx = x2 - ux * cut;
    const by = y2 - uy * cut;
    const head = Math.max(5, size * 0.17);
    ctx.strokeStyle = c.fg;
    ctx.fillStyle = c.fg;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1 + ux * cut, y1 + uy * cut);
    ctx.lineTo(bx - ux * head * 0.5, by - uy * head * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - ux * head - uy * head * 0.55, by - uy * head + ux * head * 0.55);
    ctx.lineTo(bx - ux * head + uy * head * 0.55, by - uy * head - ux * head * 0.55);
    ctx.closePath();
    ctx.fill();
  };
  if (step.cell) {
    const here = step.cell;
    for (const r of step.reads) {
      if (step.action === 'trace') arrow(here, r);
      else arrow(r, here);
    }
  }
}

/** A queen: a crown with three points on a band, drawn so it reads at every board size. */
function crown(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string): void {
  const w = s * 0.62;
  const h = s * 0.5;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + h * 0.32);
  ctx.lineTo(x - w / 2, y - h * 0.22);
  ctx.lineTo(x - w / 4, y + h * 0.04);
  ctx.lineTo(x, y - h * 0.42);
  ctx.lineTo(x + w / 4, y + h * 0.04);
  ctx.lineTo(x + w / 2, y - h * 0.22);
  ctx.lineTo(x + w / 2, y + h * 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - w / 2, y + h * 0.4, w, h * 0.16);
  for (const [px, py] of [
    [x - w / 2, y - h * 0.22],
    [x, y - h * 0.42],
    [x + w / 2, y - h * 0.22],
  ] as const) {
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1.5, s * 0.05), 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws one step of the N-Queens search: the board, the queens placed so far, the square being tried and, on a
 * conflict, a line from the queen that attacks it. A queen just taken back stays as a faint outline for one step.
 */
/** The three loop counts against n, on a vertical scale that grows with the largest count shown. */
function drawGrowth(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: GrowthStep,
  trace: GrowthTrace,
  c: ReturnType<typeof colors>,
): void {
  const left = 48;
  const right = 64;
  const top = 16;
  const bottom = 30;
  const maxN = trace.sizes.at(-1) ?? 1;
  const values = step.points.flatMap((p) => [p.linear, p.quadratic, p.logarithmic]).filter((v): v is number => v !== null);
  const maxY = Math.max(4, ...values);
  const x = (n: number): number => left + (n / maxN) * (w - left - right);
  const y = (v: number): number => h - bottom - (v / maxY) * (h - top - bottom);
  ctx.font = `500 11px ${c.mono}`;
  ctx.textBaseline = 'middle';
  // Four horizontal guides with their counts, so the scale change as n grows is visible.
  for (let g = 0; g <= 4; g++) {
    const v = Math.round((maxY * g) / 4);
    ctx.strokeStyle = c.line;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y(v));
    ctx.lineTo(w - right, y(v));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.muted;
    ctx.textAlign = 'right';
    ctx.fillText(String(v), left - 8, y(v));
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const n of trace.sizes) {
    ctx.fillStyle = c.muted;
    ctx.fillText(String(n), x(n), h - bottom + 8);
  }
  const shapes = [
    ['quadratic', c.bad],
    ['linear', c.accent],
    ['logarithmic', c.ok],
  ] as const;
  for (const [shape, color] of shapes) {
    const pts = step.points.filter((p) => p[shape] !== null).map((p) => [x(p.n), y(p[shape] ?? 0)] as const);
    if (pts.length === 0) continue;
    const on = step.focus === shape;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = on ? 4 : 2.5;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, on ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const last = step.points.filter((p) => p[shape] !== null).at(-1);
    const end = pts.at(-1);
    if (last && end) {
      ctx.font = `700 12px ${c.mono}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(last[shape]), end[0] + 9, end[1] + (shape === 'logarithmic' ? 9 : shape === 'linear' ? -9 : 0));
      ctx.font = `500 11px ${c.mono}`;
    }
  }
}

/** Huffman's waiting trees side by side, each as wide as its letters, with 0 and 1 on the branches. */
/**
 * Union-find: each set is a tree of parent links, roots on the top line with their set size, children below.
 * The nodes this step is about are lit, and the path a find walked is tinted.
 */
/**
 * The call tree: each call below the one that made it, left call first. Calls on the stack are ringed, the
 * current one is filled, finished calls show their value under them and reused results are dashed.
 */
function drawCalls(ctx: CanvasRenderingContext2D, w: number, h: number, step: RecStep, c: ReturnType<typeof colors>): void {
  const calls = step.calls;
  if (calls.length === 0) {
    ctx.fillStyle = c.muted;
    ctx.font = `600 14px ${c.font}`;
    ctx.textAlign = 'center';
    ctx.fillText('fib(…)', w / 2, h / 2);
    return;
  }
  // Room for the whole finished tree from the start, so nodes never move as calls are added.
  const full = recTrace.steps.at(-1)?.calls ?? calls;
  const fullKids: number[][] = full.map(() => []);
  for (const call of full) if (call.parent >= 0) fullKids[call.parent]?.push(call.id);
  const fullLeaves = (v: number): number =>
    Math.max(
      1,
      (fullKids[v] ?? []).reduce((s, k) => s + fullLeaves(k), 0),
    );
  const fullDepth = (v: number): number => 1 + Math.max(0, ...(fullKids[v] ?? []).map(fullDepth));
  const pad = 24;
  const slot = (w - pad * 2) / fullLeaves(0);
  const gap = Math.min(72, (h - pad * 2 - 24) / Math.max(1, fullDepth(0) - 1));
  const rw = Math.max(18, Math.min(34, slot * 0.46));
  const rh = Math.max(12, Math.min(16, gap * 0.3));
  const at = new Map<number, [number, number]>();
  const place = (v: number, d: number, x0: number): void => {
    at.set(v, [pad + slot * (x0 + fullLeaves(v) / 2), pad + rh + d * gap]);
    let x = x0;
    for (const k of fullKids[v] ?? []) {
      place(k, d + 1, x);
      x += fullLeaves(k);
    }
  };
  place(0, 0, 0);
  const onStack = new Set(step.stack);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = c.muted;
  for (const call of calls) {
    if (call.parent < 0) continue;
    const [x1, y1] = at.get(call.parent) ?? [0, 0];
    const [x2, y2] = at.get(call.id) ?? [0, 0];
    ctx.beginPath();
    ctx.moveTo(x1, y1 + rh);
    ctx.lineTo(x2, y2 - rh);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const font = Math.round(Math.max(10, Math.min(13, rw * 0.42)));
  for (const call of calls) {
    const [x, y] = at.get(call.id) ?? [0, 0];
    const current = call.id === step.current;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x - rw, y - rh, rw * 2, rh * 2, rh);
    else ctx.rect(x - rw, y - rh, rw * 2, rh * 2);
    ctx.fillStyle = current ? c.accent : c.card;
    ctx.fill();
    if (!current && call.state === 'done') {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = c.ok;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.setLineDash(call.state === 'memo' ? [4, 3] : []);
    ctx.lineWidth = onStack.has(call.id) ? 2.5 : 1.5;
    ctx.strokeStyle = onStack.has(call.id) || current ? c.accent : call.state === 'memo' ? c.muted : c.ok;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = current ? c.bg : c.fg;
    ctx.font = `600 ${font}px ${c.mono}`;
    ctx.fillText(`f(${call.n})`, x, y + 1);
    if (call.value !== null) {
      // A backing the colour of the stage keeps the links below from running through the value.
      const label = `= ${call.value}`;
      ctx.font = `600 ${Math.max(10, font - 1)}px ${c.mono}`;
      const lw = ctx.measureText(label).width + 6;
      ctx.fillStyle = c.stage;
      ctx.fillRect(x - lw / 2, y + rh + 3, lw, 14);
      ctx.fillStyle = c.muted;
      ctx.fillText(label, x, y + rh + 10);
    }
  }
}

/**
 * Fenwick tree: the values in a row with their positions, and under them one bar per tree cell, spanning the
 * positions it sums, on a row set by its length (1, 2, 4, 8). The cell in use is filled, its positions tinted.
 */
/**
 * Segment tree: the values on top, then one row of bars per level from the whole range down to single
 * positions. During a query, bars taken whole are green, bars split are outlined, bars outside are faded.
 */
function drawSegment(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: SegStep,
  nodes: readonly SegNode[],
  c: ReturnType<typeof colors>,
): void {
  const n = step.values.length - 1;
  if (n < 1) return;
  const levels = Math.max(1, ...nodes.map((nd) => nd.depth + 1));
  const pad = 16;
  const col = (w - pad * 2) / n;
  const rowH = Math.min(40, (h - pad * 2) / (levels + 1.6));
  const x = (i: number): number => pad + (i - 1) * col;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const box = (bx: number, by: number, bw: number, bh: number): void => {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(bx, by, bw, bh, 6);
    else ctx.rect(bx, by, bw, bh);
  };
  const vy = pad + 16;
  for (let i = 1; i <= n; i++) {
    ctx.fillStyle = c.muted;
    ctx.font = `600 11px ${c.mono}`;
    ctx.fillText(String(i), x(i) + col / 2, pad + 4);
    box(x(i) + 2, vy, col - 4, rowH - 6);
    ctx.fillStyle = c.card;
    ctx.fill();
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = c.fg;
    ctx.font = `600 ${Math.round(Math.min(15, rowH * 0.42))}px ${c.mono}`;
    ctx.fillText(String(step.values[i] ?? 0), x(i) + col / 2, vy + (rowH - 6) / 2 + 1);
  }
  const top = vy + rowH + 12;
  for (const nd of nodes) {
    const bx = x(nd.lo) + 2;
    const bw = col * (nd.hi - nd.lo + 1) - 4;
    const by = top + nd.depth * rowH;
    const mark = step.marks[nd.k];
    const current = nd.k === step.node;
    const v = step.tree[nd.k] ?? Infinity;
    box(bx, by, bw, rowH - 6);
    ctx.globalAlpha = mark === 'out' ? 0.4 : 1;
    ctx.fillStyle = current ? c.accent : mark === 'in' ? c.ok : c.card;
    ctx.fill();
    ctx.lineWidth = mark === 'split' ? 2.5 : 1;
    ctx.strokeStyle = mark === 'split' || current ? c.accent : c.line;
    if (mark === 'out') ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = current || mark === 'in' ? c.bg : c.fg;
    ctx.font = `600 ${Math.round(Math.min(13, rowH * 0.36))}px ${c.mono}`;
    ctx.fillText(v === Infinity ? '' : String(v), bx + bw / 2, by + (rowH - 6) / 2 + 1);
    ctx.globalAlpha = 1;
  }
}

function drawFenwick(ctx: CanvasRenderingContext2D, w: number, h: number, step: FwStep, c: ReturnType<typeof colors>): void {
  const n = step.values.length - 1;
  if (n < 1) return;
  const levels = Math.floor(Math.log2(n)) + 1;
  const pad = 16;
  const col = (w - pad * 2) / n;
  const rowH = Math.min(40, (h - pad * 2) / (levels + 2));
  const x = (i: number): number => pad + (i - 1) * col;
  const active = new Set(step.active);
  const [lo, hi] = step.span ?? [0, -1];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const box = (bx: number, by: number, bw: number, bh: number, fill: string, stroke: string): void => {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(bx, by, bw, bh, 6);
    else ctx.rect(bx, by, bw, bh);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  };
  // The values, with their positions above.
  const vy = pad + 16;
  ctx.font = `600 11px ${c.mono}`;
  for (let i = 1; i <= n; i++) {
    ctx.fillStyle = c.muted;
    ctx.fillText(String(i), x(i) + col / 2, pad + 4);
    const inSpan = i >= lo && i <= hi;
    box(x(i) + 2, vy, col - 4, rowH - 6, c.card, c.line);
    if (inSpan) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = c.accent;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = c.fg;
    ctx.font = `600 ${Math.round(Math.min(15, rowH * 0.42))}px ${c.mono}`;
    ctx.fillText(String(step.values[i] ?? 0), x(i) + col / 2, vy + (rowH - 6) / 2 + 1);
  }
  // The tree cells, shortest blocks on top.
  const top = vy + rowH + 14;
  for (let j = 1; j <= n; j++) {
    const len = low(j);
    const level = Math.log2(len);
    const by = top + level * rowH;
    const bx = x(j - len + 1) + 2;
    const bw = col * len - 4;
    const on = active.has(j);
    box(bx, by, bw, rowH - 6, on ? c.accent : c.card, on ? c.accent : c.line);
    ctx.fillStyle = on ? c.bg : c.fg;
    ctx.font = `600 ${Math.round(Math.min(13, rowH * 0.36))}px ${c.mono}`;
    ctx.fillText(`[${j}] ${step.tree[j] ?? 0}`, bx + bw / 2, by + (rowH - 6) / 2 + 1);
  }
}

/**
 * Bloom filter: the m bits in a row with their numbers, the value being added or asked about above them with a
 * line to each of its bits, and the values added so far underneath.
 */
function drawBloom(ctx: CanvasRenderingContext2D, w: number, h: number, step: BlStep, c: ReturnType<typeof colors>): void {
  const m = step.bits.length;
  const pad = 16;
  const col = (w - pad * 2) / m;
  const cell = Math.min(col - 4, 44);
  const rowY = h * 0.55;
  const cx = (p: number): number => pad + p * col + col / 2;
  const mine = new Set(step.positions);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (step.value !== null) {
    const vx = w / 2;
    const vy = rowY - Math.min(150, h * 0.32);
    // One line per hash, from the value down to its bit; the bit of this step drawn strongest.
    step.positions.forEach((p) => {
      ctx.strokeStyle = c.accent;
      ctx.globalAlpha = p === step.active ? 1 : 0.45;
      ctx.lineWidth = p === step.active ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(vx, vy + 18);
      ctx.lineTo(cx(p), rowY - cell / 2 - 4);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(vx - 32, vy - 18, 64, 36, 8);
    else ctx.rect(vx - 32, vy - 18, 64, 36);
    ctx.fillStyle = c.card;
    ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = c.fg;
    ctx.font = `700 16px ${c.mono}`;
    ctx.fillText(String(step.value), vx, vy + 1);
  }
  for (let p = 0; p < m; p++) {
    const x = cx(p) - cell / 2;
    const y = rowY - cell / 2;
    const on = step.bits[p] ?? false;
    const now = p === step.active;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, cell, cell, 6);
    else ctx.rect(x, y, cell, cell);
    ctx.fillStyle = now ? c.accent : c.card;
    ctx.fill();
    if (!now && mine.has(p)) {
      // The other bits of this value: the legend's "frontier" shade, accent at 45 %.
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = c.accent;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = now ? c.accent : c.line;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = now ? c.bg : on ? c.fg : c.muted;
    ctx.font = `${on ? 700 : 400} ${Math.round(Math.min(18, cell * 0.45))}px ${c.mono}`;
    ctx.fillText(on ? '1' : '0', cx(p), rowY + 1);
    ctx.fillStyle = c.muted;
    ctx.font = `500 11px ${c.mono}`;
    ctx.fillText(String(p), cx(p), rowY + cell / 2 + 12);
  }
  ctx.fillStyle = c.fg;
  ctx.font = `600 13px ${c.mono}`;
  ctx.fillText(step.added.length ? `{ ${step.added.join(', ')} }` : '{ }', w / 2, Math.min(h - 18, rowY + cell / 2 + 44));
}

function drawSets(ctx: CanvasRenderingContext2D, w: number, h: number, step: UfStep, c: ReturnType<typeof colors>): void {
  const n = step.parent.length;
  const kids: number[][] = Array.from({ length: n }, () => []);
  const roots: number[] = [];
  step.parent.forEach((p, i) => (p === i ? roots.push(i) : kids[p]?.push(i)));
  const width = (v: number): number =>
    Math.max(
      1,
      (kids[v] ?? []).reduce((s, k) => s + width(k), 0),
    );
  const depth = (v: number): number => 1 + Math.max(0, ...(kids[v] ?? []).map(depth));
  const total = roots.reduce((s, r) => s + width(r), 0);
  const levels = Math.max(1, ...roots.map(depth));
  const pad = 30;
  const slot = (w - pad * 2) / Math.max(1, total);
  const gap = Math.min(80, (h - pad * 2 - 20) / Math.max(1, levels - 1 || 1));
  const r = Math.max(11, Math.min(20, slot * 0.34, gap * 0.3));
  const at = new Map<number, [number, number]>();
  let left = 0;
  const place = (v: number, d: number, x0: number): void => {
    at.set(v, [pad + slot * (x0 + width(v) / 2), pad + 14 + d * gap]);
    let x = x0;
    for (const k of kids[v] ?? []) {
      place(k, d + 1, x);
      x += width(k);
    }
  };
  for (const root of roots) {
    place(root, 0, left);
    left += width(root);
  }
  const focus = new Set(step.focus);
  const path = new Set(step.path);
  // Links point up, from a child to its parent.
  ctx.lineWidth = 2;
  for (let v = 0; v < n; v++) {
    const p = step.parent[v] ?? v;
    if (p === v) continue;
    const [x1, y1] = at.get(v) ?? [0, 0];
    const [x2, y2] = at.get(p) ?? [0, 0];
    const d = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / d;
    const uy = (y2 - y1) / d;
    const on = path.has(v) && path.has(p);
    ctx.strokeStyle = on ? c.accent : c.muted;
    ctx.fillStyle = ctx.strokeStyle;
    const tipX = x2 - ux * (r + 3);
    const tipY = y2 - uy * (r + 3);
    ctx.beginPath();
    ctx.moveTo(x1 + ux * r, y1 + uy * r);
    ctx.lineTo(tipX - ux * 6, tipY - uy * 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - ux * 9 - uy * 5, tipY - uy * 9 + ux * 5);
    ctx.lineTo(tipX - ux * 9 + uy * 5, tipY - uy * 9 - ux * 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let v = 0; v < n; v++) {
    const [x, y] = at.get(v) ?? [0, 0];
    const lit = focus.has(v);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = lit ? c.accent : c.card;
    ctx.fill();
    if (!lit && path.has(v)) {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = c.accent;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = step.parent[v] === v ? 3 : 1.5;
    ctx.strokeStyle = lit ? c.accent : step.parent[v] === v ? c.ok : c.line;
    ctx.stroke();
    ctx.fillStyle = lit ? c.bg : c.fg;
    ctx.font = `700 ${Math.round(r * 0.8)}px ${c.font}`;
    ctx.fillText(ufName(v), x, y + 1);
    if (step.parent[v] === v) {
      ctx.fillStyle = c.muted;
      ctx.font = `600 11px ${c.mono}`;
      ctx.fillText(String(step.size[v] ?? 1), x, y - r - 9);
    }
  }
}

function drawForest(ctx: CanvasRenderingContext2D, w: number, h: number, step: HuffStep, c: ReturnType<typeof colors>): void {
  const leaves = (n: HuffNode | null): number => (!n ? 0 : n.ch !== null ? 1 : leaves(n.left) + leaves(n.right));
  const depth = (n: HuffNode | null): number => (!n ? 0 : 1 + Math.max(depth(n.left), depth(n.right)));
  const total = step.forest.reduce((s, n) => s + leaves(n), 0);
  const levels = Math.max(1, ...step.forest.map(depth));
  const pad = 22;
  const codeRow = step.codes ? 20 : 0;
  const slot = (w - pad * 2) / Math.max(1, total);
  const gap = Math.min(64, (h - pad * 2 - codeRow - 18) / Math.max(1, levels - 1 || 1));
  const r = Math.max(10, Math.min(19, slot * 0.36, gap * 0.36));
  const focus = new Set(step.focus);
  const made = step.action === 'merge' || step.action === 'codes';
  type Placed = { n: HuffNode; x: number; y: number };
  const placed: Placed[] = [];
  const links: [Placed, Placed, string][] = [];
  let leaf = 0;
  const place = (n: HuffNode, d: number): Placed => {
    let p: Placed;
    if (n.ch !== null) {
      p = { n, x: pad + slot * (leaf + 0.5), y: pad + d * gap };
      leaf++;
    } else {
      const kids: [Placed, string][] = [];
      if (n.left) kids.push([place(n.left, d + 1), '0']);
      if (n.right) kids.push([place(n.right, d + 1), '1']);
      const xs = kids.map(([k]) => k.x);
      p = { n, x: (Math.min(...xs) + Math.max(...xs)) / 2, y: pad + d * gap };
      for (const [k, bit] of kids) links.push([p, k, bit]);
    }
    placed.push(p);
    return p;
  };
  // Trees grow down from a shared top line, so the newest tree, at the end, is as easy to find as the others.
  for (const tree of step.forest) place(tree, 0);
  ctx.lineWidth = 2;
  ctx.font = `600 11px ${c.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [a, b, bit] of links) {
    ctx.strokeStyle = c.line;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    const mx = (a.x + b.x) / 2 + (bit === '0' ? -7 : 7);
    ctx.fillStyle = c.muted;
    ctx.fillText(bit, mx, (a.y + b.y) / 2 - 4);
  }
  for (const p of placed) {
    const on = focus.has(p.n.id);
    const ring = on ? (made ? c.ok : c.accent) : c.line;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = c.card;
    ctx.fill();
    if (on) {
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = ring;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = on ? 3 : 1.5;
    ctx.strokeStyle = ring;
    ctx.stroke();
    ctx.fillStyle = c.fg;
    if (p.n.ch !== null) {
      ctx.font = `700 ${Math.round(r * 0.85)}px ${c.font}`;
      ctx.fillText(p.n.ch, p.x, p.y + 1);
      ctx.font = `600 10px ${c.mono}`;
      ctx.fillStyle = c.muted;
      ctx.fillText(String(p.n.w), p.x + r * 0.9, p.y - r * 0.95);
      const code = step.codes?.[p.n.ch];
      if (code) {
        ctx.font = `700 11px ${c.mono}`;
        ctx.fillStyle = c.ok;
        ctx.fillText(code, p.x, p.y + r + 12);
      }
    } else {
      ctx.font = `700 ${Math.round(r * 0.75)}px ${c.mono}`;
      ctx.fillText(String(p.n.w), p.x, p.y + 1);
    }
  }
}

/** Activities as bars on a day's timeline, one row each, with a line where the room is free again. */
function drawTimeline(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: GreedyStep,
  trace: GreedyTrace,
  c: ReturnType<typeof colors>,
): void {
  const n = step.rows.length;
  const left = 34;
  const right = 14;
  const top = 12;
  const axis = 24;
  const row = Math.max(14, Math.min(34, (h - top - axis) / Math.max(1, n)));
  const x = (hour: number): number => left + (hour / DAY) * (w - left - right);
  const bottom = top + row * n;
  // Hour marks every 3 hours (6 on a narrow stage), with faint lines up through the rows.
  ctx.font = `500 11px ${c.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const every = w < 480 ? 6 : 3;
  for (let hour = 0; hour <= DAY; hour += every) {
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(x(hour), top);
    ctx.lineTo(x(hour), bottom);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.muted;
    ctx.fillText(String(hour), x(hour), bottom + 6);
  }
  step.rows.forEach((i, r) => {
    const a = trace.acts[i];
    if (!a) return;
    const state = step.states[i] ?? 'idle';
    const y = top + r * row + row * 0.18;
    const bh = row * 0.64;
    const color = state === 'kept' ? c.ok : state === 'active' ? c.accent : state === 'dropped' ? c.muted : c.bar;
    ctx.globalAlpha = state === 'dropped' ? 0.45 : 1;
    ctx.fillStyle = color;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x(a.start), y, x(a.end) - x(a.start), bh, 5);
    else ctx.rect(x(a.start), y, x(a.end) - x(a.start), bh);
    ctx.fill();
    if (state === 'dropped') {
      ctx.strokeStyle = c.muted;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
    ctx.font = `700 12px ${c.font}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = state === 'idle' || state === 'dropped' ? c.muted : c.fg;
    ctx.fillText(actName(i), left - 10, y + bh / 2);
  });
  if (step.free !== null) {
    const fx = x(step.free);
    ctx.strokeStyle = c.ok;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(fx, top - 4);
    ctx.lineTo(fx, bottom + 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawBoard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: QueensStep,
  n: number,
  c: ReturnType<typeof colors>,
): void {
  const label = 22;
  const size = Math.max(16, Math.min(72, (h - 16 - label) / n, (w - 16 - label) / n));
  const ox = (w - size * n + label) / 2;
  const oy = (h - size * n - label) / 2;
  const center = (r: number, k: number): [number, number] => [ox + k * size + size / 2, oy + r * size + size / 2];
  const [cr, ck] = step.cell ?? [-1, -1];
  const solved = step.action === 'solved';
  for (let r = 0; r < n; r++) {
    for (let k = 0; k < n; k++) {
      const x = ox + k * size;
      const y = oy + r * size;
      ctx.fillStyle = c.card;
      ctx.fillRect(x, y, size, size);
      if ((r + k) % 2 === 1) {
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = c.bar;
        ctx.fillRect(x, y, size, size);
        ctx.globalAlpha = 1;
      }
      if (r === cr && k === ck && step.action !== 'back') {
        ctx.globalAlpha = step.action === 'conflict' ? 0.3 : 0.45;
        ctx.fillStyle = step.action === 'conflict' ? c.bad : c.accent;
        ctx.fillRect(x, y, size, size);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = step.action === 'conflict' ? c.bad : c.accent;
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);
      }
    }
  }
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1;
  ctx.strokeRect(ox, oy, size * n, size * n);

  // Row numbers down the side and column numbers along the bottom, as the captions count them.
  ctx.font = `600 ${Math.max(10, Math.round(Math.min(size * 0.3, 13)))}px ${c.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i === cr ? c.accent : c.muted;
    ctx.fillText(String(i + 1), ox - label / 2, oy + i * size + size / 2);
    ctx.fillStyle = i === ck ? c.accent : c.muted;
    ctx.fillText(String(i + 1), ox + i * size + size / 2, oy + n * size + label / 2);
  }

  if (step.action === 'conflict' && step.attacker && step.cell) {
    const [x1, y1] = center(step.attacker[0], step.attacker[1]);
    const [x2, y2] = center(step.cell[0], step.cell[1]);
    ctx.strokeStyle = c.bad;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  step.queens.forEach((k, r) => {
    if (k < 0) return;
    const [x, y] = center(r, k);
    const attacker = step.action === 'conflict' && step.attacker?.[0] === r;
    crown(ctx, x, y, size, solved ? c.ok : attacker ? c.bad : c.fg);
  });
  if (step.action === 'back' && step.cell) {
    const [x, y] = center(step.cell[0], step.cell[1]);
    ctx.globalAlpha = 0.3;
    crown(ctx, x, y, size, c.fg);
    ctx.globalAlpha = 1;
  }
}

/**
 * Draws one step of KMP. While the prefix table is built, the pattern sits alone with its table under it. During
 * the search the text runs along the top, the pattern slides under it, and the table follows the pattern, so a
 * slide can be read straight off the number under the last matched letter.
 */
function drawText(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: KmpStep,
  trace: KmpTrace,
  c: ReturnType<typeof colors>,
): void {
  const { text, pattern } = trace;
  const m = pattern.length;
  const searching = step.phase === 'search';
  // Keep the layout still from step to step: wide enough for the text and the furthest the pattern ever slides.
  const reach = Math.max(text.length, m, ...trace.steps.filter((x) => x.phase === 'search').map((x) => x.shift + m));
  const cols = searching ? reach : m;
  const names = [t('kmpRowText'), t('kmpRowPattern'), t('kmpRowTable')];
  ctx.font = `600 13px ${c.font}`;
  const labelW = Math.max(...names.map((l) => ctx.measureText(l).width)) + 14;
  const size = Math.max(12, Math.min(44, (w - 20 - labelW) / Math.max(1, cols), (h - 40) / 4.6));
  const gap = size * 0.5;
  const rowsH = searching ? size * 3 + gap * 2 : size * 2 + gap;
  const ox = (w - labelW - cols * size) / 2 + labelW;
  const oy = (h - rowsH) / 2;
  const letterFont = `600 ${Math.max(10, Math.round(size * 0.46))}px ${c.mono}`;
  const smallFont = `600 ${Math.max(9, Math.round(size * 0.34))}px ${c.mono}`;
  const radius = Math.min(6, size * 0.18);
  const cell = (x: number, y: number, fill: string, alpha: number, stroke: string | null): void => {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x + 1.5, y + 1.5, size - 3, size - 3, radius);
    else ctx.rect(x + 1.5, y + 1.5, size - 3, size - 3);
    ctx.fillStyle = c.card;
    ctx.fill();
    if (alpha > 0) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = stroke ? 2.5 : 1;
    ctx.strokeStyle = stroke ?? c.line;
    ctx.stroke();
  };
  const letter = (ch: string, x: number, y: number): void => {
    ctx.font = letterFont;
    ctx.textAlign = 'center';
    ctx.fillStyle = c.fg;
    ctx.fillText(ch, x + size / 2, y + size / 2 + 1);
  };
  const rowName = (name: string, y: number): void => {
    ctx.font = `600 13px ${c.font}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = c.muted;
    ctx.fillText(name, ox - 10, y);
  };
  ctx.textBaseline = 'middle';
  const outcome = step.outcome === 'match' ? c.ok : step.outcome === 'mismatch' ? c.bad : c.accent;

  if (!searching) {
    // The prefix table: pattern on top, its table below. i is the letter being placed, j the prefix letter it meets.
    const py = oy;
    const ty = oy + size + gap;
    rowName(names[1] ?? '', py + size / 2);
    rowName(names[2] ?? '', ty + size / 2);
    [...pattern].forEach((ch, k) => {
      const x = ox + k * size;
      const isI = k === step.i && step.action !== 'start';
      const isJ = k === step.j && step.outcome !== null && k !== step.i;
      cell(x, py, outcome, isI ? 0.35 : 0, isI ? outcome : isJ ? c.accent : null);
      letter(ch, x, py);
      const v = step.lps[k];
      const fresh = k === step.i && step.action === 'table';
      cell(x, ty, c.accent, fresh ? 1 : 0, null);
      if (v !== null && v !== undefined) {
        ctx.font = smallFont;
        ctx.textAlign = 'center';
        ctx.fillStyle = fresh ? c.bg : c.fg;
        ctx.fillText(String(v), x + size / 2, ty + size / 2 + 1);
      }
    });
    return;
  }

  // The search: text, sliding pattern, and the table under the pattern.
  const xy = oy;
  const py = oy + size + gap;
  const ty = py + size + gap;
  rowName(names[0] ?? '', xy + size / 2);
  if (step.action !== 'done') {
    rowName(names[1] ?? '', py + size / 2);
    rowName(names[2] ?? '', ty + size * 0.4);
  }
  const inMatch = new Set(step.found.flatMap((s0) => Array.from({ length: m }, (_, k) => s0 + k)));
  const comparing = step.outcome !== null;
  const live = step.action !== 'start' && step.action !== 'done';
  [...text].forEach((ch, k) => {
    const x = ox + k * size;
    const here = comparing && k === step.i;
    const matched = !here && live && k >= step.shift && k < step.i;
    const alpha = here ? 0.35 : inMatch.has(k) ? 0.3 : matched ? 0.18 : 0;
    cell(x, xy, here ? outcome : c.ok, alpha, here ? outcome : null);
    letter(ch, x, xy);
  });
  // A bar under each match found so far.
  ctx.fillStyle = c.ok;
  for (const s0 of step.found) ctx.fillRect(ox + s0 * size + 3, xy + size + 2, m * size - 6, 3);
  if (step.action === 'done') return;
  [...pattern].forEach((ch, k) => {
    const x = ox + (step.shift + k) * size;
    const here = comparing && k === step.j;
    const matched = k < step.j || step.action === 'found';
    cell(x, py, here ? outcome : c.ok, here ? 0.35 : matched ? 0.18 : 0, here ? outcome : null);
    letter(ch, x, py);
    const v = step.lps[k];
    // On a slide, the entry that decides how far the pattern moves is the one under the last matched letter.
    const decides = step.action === 'slide' && k === step.j - 1;
    if (v !== null && v !== undefined) {
      ctx.font = smallFont;
      ctx.textAlign = 'center';
      ctx.fillStyle = decides ? c.accent : c.muted;
      ctx.fillText(String(v), x + size / 2, ty + size * 0.4);
    }
    if (decides) {
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + size * 0.18, ty, size * 0.64, size * 0.8);
    }
  });
}

/**
 * Draws one step of a graph algorithm on nodes and edges: edges first (kept in green, the one being looked at in
 * the accent colour, left-out ones dashed), weights on undirected graphs, arrows on directed ones, then the nodes
 * with their names and a small label each (arrows still to come, group, or cheapest known link).
 */
function drawNetwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: NetStep,
  net: Net,
  c: ReturnType<typeof colors>,
): void {
  const r = Math.max(13, Math.min(22, h * 0.07, w * 0.045));
  const padX = r + 26;
  const padY = r + 18;
  const at = (i: number): [number, number] => {
    const [x, y] = net.pos[i] ?? [0.5, 0.5];
    return [padX + x * (w - padX * 2), padY + y * (h - padY * 2)];
  };
  ctx.lineCap = 'round';
  net.edges.forEach((e, k) => {
    const state = step.edges[k] ?? 'idle';
    const [x1, y1] = at(e.u);
    const [x2, y2] = at(e.v);
    const d = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / d;
    const uy = (y2 - y1) / d;
    const color = state === 'kept' ? c.ok : state === 'active' ? c.accent : state === 'dropped' ? c.muted : c.bar;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = state === 'idle' ? 2 : state === 'dropped' ? 1.5 : 4;
    ctx.globalAlpha = state === 'dropped' ? 0.6 : 1;
    if (state === 'dropped') ctx.setLineDash([5, 6]);
    const end = net.directed ? r + 9 : r;
    ctx.beginPath();
    ctx.moveTo(x1 + ux * r, y1 + uy * r);
    ctx.lineTo(x2 - ux * end, y2 - uy * end);
    ctx.stroke();
    ctx.setLineDash([]);
    if (net.directed) {
      const bx = x2 - ux * (r + 2);
      const by = y2 - uy * (r + 2);
      const head = 10;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - ux * head - uy * head * 0.55, by - uy * head + ux * head * 0.55);
      ctx.lineTo(bx - ux * head + uy * head * 0.55, by - uy * head - ux * head * 0.55);
      ctx.closePath();
      ctx.fill();
    }
    if (net.weighted) {
      // The weight sits on a small card in the middle of the edge, so it stays readable over the line.
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      ctx.font = `600 12px ${c.mono}`;
      // Max flow shows flow / capacity instead of the bare weight.
      const text = step.edgeText?.[k] ?? String(e.w);
      const tw = ctx.measureText(text).width + 10;
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.card;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(mx - tw / 2, my - 9, tw, 18, 6);
      else ctx.rect(mx - tw / 2, my - 9, tw, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = state === 'idle' || state === 'dropped' ? c.muted : c.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, mx, my + 1);
    }
    ctx.globalAlpha = 1;
  });

  net.pos.forEach((_, i) => {
    const state = step.nodes[i] ?? 'idle';
    const [x, y] = at(i);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = state === 'active' ? c.accent : c.card;
    ctx.fill();
    if (state === 'ready' || state === 'done') {
      ctx.globalAlpha = state === 'ready' ? 0.3 : 0.22;
      ctx.fillStyle = state === 'ready' ? c.accent : c.ok;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = state === 'idle' ? 1.5 : 2.5;
    ctx.strokeStyle = state === 'idle' ? c.line : state === 'done' ? c.ok : c.accent;
    ctx.stroke();
    ctx.font = `700 ${Math.round(r * 0.8)}px ${c.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = state === 'active' ? c.bg : c.fg;
    ctx.fillText(name(i), x, y + 1);
    const label = step.labels[i];
    if (label !== null && label !== undefined) {
      ctx.font = `600 11px ${c.mono}`;
      const tw = Math.max(18, ctx.measureText(label).width + 10);
      const bx = x + r * 0.55;
      const by = y - r - 14;
      ctx.fillStyle = c.card;
      ctx.strokeStyle = c.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(bx, by, tw, 17, 8);
      else ctx.rect(bx, by, tw, 17);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.muted;
      ctx.fillText(label, bx + tw / 2, by + 9);
    }
  });
}

function explainKey(): string {
  const step = kind() === 'graph' ? graphTrace.steps[index] : arrayTrace.steps[index];
  const action = step?.action ?? 'start';
  if (kind() === 'graph') {
    const map: Record<string, string> = {
      start: 'explain_gstart',
      visit: 'explain_visit',
      found: 'explain_gfound',
      none: 'explain_none',
    };
    return map[action] ?? 'explain_start';
  }
  const map: Record<string, string> = {
    start: 'explain_start',
    compare: 'explain_compare',
    swap: 'explain_swap',
    write: 'explain_write',
    found: 'explain_found',
    miss: 'explain_miss',
    done: 'explain_done',
  };
  return map[action] ?? 'explain_start';
}

function renderMeasures(): void {
  const box = $('measures');
  box.replaceChildren();
  const add = (label: string, value: string): void => {
    const pair = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    pair.append(dt, dd);
    box.append(pair);
  };
  if (kind() === 'structure') {
    const step = demoSteps[index];
    add(t('m_items'), String(step ? demoCount(algo as DemoKind, step) : 0));
  } else if (kind() === 'network') {
    const step = netTrace.steps[index];
    if (algo === 'topo') {
      add(t('m_output'), String(step?.order.length ?? 0));
    } else if (algo === 'flow') {
      add(t('m_flow'), String(step?.total ?? 0));
      add(t('m_paths'), String(step?.round ?? 0));
    } else if (algo === 'scc') {
      add(t('m_components'), String(step?.order.length ?? 0));
    } else if (algo === 'cycle') {
      add(t('m_finished'), String(step?.nodes.filter((s) => s === 'done').length ?? 0));
      add(t('m_cycle'), step?.action === 'done' ? (step.order.length > 0 ? String(step.order.length) : t('none')) : '–');
    } else if (algo === 'bellman') {
      add(t('m_round'), String(step?.round ?? 0));
      add(t('m_updates'), String(step?.total ?? 0));
    } else {
      add(t('m_kept'), String(step?.order.length ?? 0));
      add(t('m_total'), String(step?.total ?? 0));
    }
  } else if (kind() === 'string') {
    const step = kmpTrace.steps[index];
    add(t('m_compare'), String(step?.comparisons ?? 0));
    add(t('m_matches'), String(step?.found.length ?? 0));
  } else if (kind() === 'basics') {
    const last = growthTrace.steps[index]?.points.at(-1);
    add('n', String(last?.n ?? '–'));
    add(t('cx_loop2'), String(last?.quadratic ?? '–'));
  } else if (kind() === 'segment') {
    const step = segDemo.steps[index];
    add(t('m_visited'), String(Object.keys(step?.marks ?? {}).length));
    add(t('m_best'), step?.best === null || step === undefined ? '–' : String(step.best));
  } else if (kind() === 'bloom') {
    const step = blSteps[index];
    add(t('m_bits_on'), `${step?.bits.filter(Boolean).length ?? 0} / ${step?.bits.length ?? 0}`);
    add(t('m_added'), String(step?.added.length ?? 0));
  } else if (kind() === 'fenwick') {
    const step = fwSteps[index];
    let touched = 0;
    for (let k = 0; k <= index; k++) touched += fwSteps[k]?.active.length ?? 0;
    add(t('m_touched'), String(touched));
    add(t('m_running'), step?.total === null || step === undefined ? '–' : String(step.total));
  } else if (kind() === 'calls') {
    const step = recTrace.steps[index];
    add(t('m_calls'), String(step?.calls.length ?? 0));
    add(t('m_stack'), String(step?.stack.length ?? 0));
    add(t('m_reused'), String(step?.calls.filter((c) => c.state === 'memo').length ?? 0));
  } else if (kind() === 'sets') {
    const step = ufSteps[index];
    add(t('m_sets'), String(step ? step.parent.filter((p, i) => p === i).length : 0));
    // Links climbed by every find so far: what path compression keeps small.
    let links = 0;
    for (let k = 0; k <= index; k++) if (ufSteps[k]?.action === 'find') links += (ufSteps[k]?.path.length ?? 1) - 1;
    add(t('m_links'), String(links));
  } else if (kind() === 'forest') {
    const step = huffTrace.steps[index];
    add(t('m_trees'), String(step?.forest.length ?? 0));
    const done = step?.action === 'done' ? step.say.vars['bits'] : undefined;
    add(t('m_bits'), done === undefined ? '–' : String(done));
  } else if (kind() === 'greedy') {
    const step = greedyTrace.steps[index];
    add(t('m_chosen'), String(step?.kept.length ?? 0));
    add(t('m_free'), step?.free === null || step === undefined ? '–' : String(step.free));
  } else if (kind() === 'backtrack') {
    const step = queensTrace.steps[index];
    add(t('m_tries'), String(step?.tries ?? 0));
    add(t('m_backs'), String(step?.backs ?? 0));
  } else if (kind() === 'dp') {
    const step = dpTrace.steps[index];
    const filled = step ? step.table.flat().filter((v) => v !== null).length : 0;
    add(t('m_cells'), `${filled} / ${dpTrace.cells}`);
    const known = step?.action === 'trace' || step?.action === 'done';
    add(t('m_answer'), known ? shownNumber(dpTrace.answer) : t('none'));
  } else if (kind() === 'graph') {
    add(t('m_visits'), String(graphTrace.visits));
    if (algo === 'astar') add(t('m_dijkstra_visits'), String(GRAPHS.dijkstra(grid).visits));
    add(t('m_cost'), graphTrace.cost === null ? t('none') : String(graphTrace.cost));
    add(t('m_length'), graphTrace.path.length > 0 ? String(graphTrace.path.length - 1) : t('none'));
  } else {
    const step = arrayTrace.steps[index];
    add(t('m_compare'), String(step?.comparisons ?? 0));
    add(t('m_swap'), String(step?.swaps ?? 0));
  }
}

/** The step index drawn last, and the animation frame in flight, for the move between two array steps. */
let drawn = 0;
let frame = 0;

/** Animates one step forward on an array: a swap slides two bars past each other, a write resizes one. */
function animateStep(canvas: HTMLCanvasElement, from: ArrayStep, to: ArrayStep, c: ReturnType<typeof colors>): void {
  const duration = Math.min(280, interval * 0.7);
  const t0 = performance.now();
  const tick = (now: number): void => {
    const p = Math.min(1, (now - t0) / duration);
    const [ctx, w, h] = fit(canvas);
    if (ctx) drawBars(ctx, w, h, to, c, { from, p });
    if (p < 1) frame = requestAnimationFrame(tick);
  };
  tick(t0);
}

function render(): void {
  const c = colors();
  const canvas = $<HTMLCanvasElement>('stage');
  const from = drawn;
  drawn = index;
  cancelAnimationFrame(frame);
  const prev = arrayTrace.steps[from];
  const next = arrayTrace.steps[index];
  const moving =
    (kind() === 'sort' || kind() === 'search') &&
    from === index - 1 &&
    prev !== undefined &&
    next !== undefined &&
    (next.action === 'swap' || next.action === 'write') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [ctx, w, h] = fit(canvas);
  if (moving) {
    animateStep(canvas, prev, next, c);
  } else if (ctx) {
    if (kind() === 'graph') {
      const step = graphTrace.steps[index];
      if (step) drawGrid(ctx, w, h, step, c);
    } else if (kind() === 'structure') {
      const step = demoSteps[index];
      if (step) drawStructure(ctx, w, h, step, algo as DemoKind, c);
    } else if (kind() === 'dp') {
      const step = dpTrace.steps[index];
      if (step && algo === 'floyd' && floydNet) drawFloyd(ctx, w, h, step, floydNet, c);
      else if (step) drawTable(ctx, w, h, step, dpTrace, c);
    } else if (kind() === 'basics') {
      const step = growthTrace.steps[index];
      if (step) drawGrowth(ctx, w, h, step, growthTrace, c);
    } else if (kind() === 'sets') {
      const step = ufSteps[index];
      if (step) drawSets(ctx, w, h, step, c);
    } else if (kind() === 'calls') {
      const step = recTrace.steps[index];
      if (step) drawCalls(ctx, w, h, step, c);
    } else if (kind() === 'fenwick') {
      const step = fwSteps[index];
      if (step) drawFenwick(ctx, w, h, step, c);
    } else if (kind() === 'bloom') {
      const step = blSteps[index];
      if (step) drawBloom(ctx, w, h, step, c);
    } else if (kind() === 'segment') {
      const step = segDemo.steps[index];
      if (step) drawSegment(ctx, w, h, step, segDemo.nodes, c);
    } else if (kind() === 'forest') {
      const step = huffTrace.steps[index];
      if (step) drawForest(ctx, w, h, step, c);
    } else if (kind() === 'greedy') {
      const step = greedyTrace.steps[index];
      if (step) drawTimeline(ctx, w, h, step, greedyTrace, c);
    } else if (kind() === 'backtrack') {
      const step = queensTrace.steps[index];
      if (step) drawBoard(ctx, w, h, step, queensTrace.n, c);
    } else if (kind() === 'string') {
      const step = kmpTrace.steps[index];
      if (step) drawText(ctx, w, h, step, kmpTrace, c);
    } else if (kind() === 'network') {
      const step = netTrace.steps[index];
      if (step) drawNetwork(ctx, w, h, step, netTrace.net, c);
    } else {
      const step = arrayTrace.steps[index];
      if (step) drawBars(ctx, w, h, step, c);
    }
  }
  renderMeasures();
  drawRival();
  lightStep(currentStep());
  $('explain').textContent = captionText();
  const total = totalSteps();
  $('back').toggleAttribute('disabled', index === 0);
  $('forward').toggleAttribute('disabled', index >= total - 1);
  $('play-label').textContent = t(timer ? 'pause' : 'play');
  $('play').setAttribute('aria-pressed', String(timer !== undefined));
  const scrub = $input('scrub');
  scrub.max = String(Math.max(0, total - 1));
  scrub.value = String(index);
  scrub.setAttribute('aria-valuetext', t('stepOf', { n: index + 1, total }));
  $('stepcount').textContent = t('stepOf', { n: index + 1, total });
  if (total > 1 && index >= total - 1) markExplored(algo);
  if (question && answered === null && index !== question.at) {
    question = null;
    renderQuiz();
  }
}

/** The step on screen, whatever the kind of topic, for the code card to light its line. */
function currentStep(): Lightable | undefined {
  switch (kind()) {
    case 'graph':
      return graphTrace.steps[index];
    case 'structure':
      return demoSteps[index];
    case 'dp':
      return dpTrace.steps[index];
    case 'backtrack':
      return queensTrace.steps[index];
    case 'greedy':
      return greedyTrace.steps[index];
    case 'forest':
      return huffTrace.steps[index];
    case 'sets':
      return ufSteps[index];
    case 'calls':
      return recTrace.steps[index];
    case 'fenwick':
      return fwSteps[index];
    case 'bloom':
      return blSteps[index];
    case 'segment':
      return segDemo.steps[index];
    case 'basics':
      return growthTrace.steps[index];
    case 'string':
      return kmpTrace.steps[index];
    case 'network':
      return netTrace.steps[index];
    default:
      return arrayTrace.steps[index];
  }
}

/** What the current step says: a recorded caption for structures and tables, a generic one for arrays and grids. */
function captionText(): string {
  const recorded: Record<string, () => { key: string; vars: Record<string, string | number> } | undefined> = {
    structure: () => demoSteps[index]?.say,
    dp: () => dpTrace.steps[index]?.say,
    backtrack: () => queensTrace.steps[index]?.say,
    greedy: () => greedyTrace.steps[index]?.say,
    forest: () => huffTrace.steps[index]?.say,
    sets: () => ufSteps[index]?.say,
    calls: () => recTrace.steps[index]?.say,
    fenwick: () => fwSteps[index]?.say,
    bloom: () => blSteps[index]?.say,
    segment: () => segDemo.steps[index]?.say,
    basics: () => growthTrace.steps[index]?.say,
    string: () => kmpTrace.steps[index]?.say,
    network: () => netTrace.steps[index]?.say,
  };
  const own = kind() === 'sort' || kind() === 'search' ? arrayTrace.steps[index]?.say : undefined;
  if (own) return t(own.key, own.vars);
  const read = recorded[kind()];
  if (!read) return t(explainKey());
  const said = read();
  return said ? t(said.key, said.vars) : '';
}

function stop(): void {
  if (timer !== undefined) clearInterval(timer);
  timer = undefined;
}

function start(): void {
  stop();
  timer = setInterval(() => {
    if (index < totalSteps() - 1) index++;
    // Stop as soon as the last step shows, so the button reads "Play" again on that same frame.
    if (index >= totalSteps() - 1) stop();
    render();
  }, interval);
}

/** Recomputes the trace for the current algorithm and data, and returns to the first step. */
function build(): void {
  stop();
  const sorted = [...values].sort((a, b) => a - b);
  if (kind() === 'sort') {
    arrayTrace = (SORT_ALGOS[algo] ?? SORTS.bubble)(values);
  } else if (kind() === 'search') {
    // The window works on the values as they are; the other searches need them sorted.
    arrayTrace = (SEARCH_ALGOS[algo] ?? SEARCHES.linear)(algo === 'window' ? values : sorted, target);
  } else if (kind() === 'structure') {
    demoSteps = runDemo(algo as DemoKind, values, target);
  } else if (kind() === 'basics') {
    growthTrace = growth();
  } else if (kind() === 'sets') {
    ufSteps = ufDemo(seed);
  } else if (kind() === 'calls') {
    recTrace = fibCalls(recN, recMemo);
  } else if (kind() === 'fenwick') {
    fwSteps = fenwickDemo(seed);
  } else if (kind() === 'bloom') {
    blSteps = bloomDemo(seed);
  } else if (kind() === 'segment') {
    segDemo = segmentDemo(seed);
  } else if (kind() === 'forest') {
    huffTrace = huffman(huffText);
  } else if (kind() === 'greedy') {
    greedyTrace = (GREEDY_ALGOS[algo as GreedyId] ?? GREEDY_ALGOS.activity)(makeActivities(seed));
  } else if (kind() === 'backtrack') {
    queensTrace = queens(queensN);
  } else if (kind() === 'string') {
    kmpTrace = kmp(kmpText, kmpPattern);
  } else if (kind() === 'network') {
    const which = NETWORK_ALGOS[algo as NetworkId] ?? NETWORK_ALGOS.kruskal;
    netTrace = which.run(makeNet(seed, which.directed, 'signed' in which && which.signed, 'cyclic' in which && which.cyclic));
  } else if (kind() === 'dp') {
    if (algo === 'knapsack') {
      const { items, capacity } = randomItems(seed);
      dpTrace = knapsack(items, capacity);
    } else if (algo === 'lis') {
      dpTrace = longestIncreasing(randomSequence(seed));
    } else if (algo === 'kadane') {
      dpTrace = maxSubarray(randomGains(seed));
    } else if (algo === 'coins') {
      const { coins, amount } = randomCoins(seed);
      dpTrace = coinChange(coins, amount);
    } else if (algo === 'fib') {
      dpTrace = fibonacci(8 + (seed % 8));
    } else if (algo === 'floyd') {
      const net = makeNet(seed, true, true);
      floydNet = net;
      dpTrace = floydWarshall(net.pos.length, net.edges, name);
    } else {
      dpTrace = (algo === 'edit' ? editDistance : lcs)(wordA, wordB);
    }
  } else {
    graphTrace = GRAPHS[algo as keyof typeof GRAPHS](grid);
  }
  index = 0;
  renderLesson();
  resetQuiz(true);
  render();
}

/** Fills the lesson panel, the topic header and the legend for the current topic. */
function renderLesson(): void {
  const tp = topic(algo);
  if (!tp) return;
  const name = t('alg_' + algo);
  $('crumb').textContent = t('g_' + tp.category);
  $('topic-title').textContent = name;
  const badge = $('level');
  badge.className = `badge lvl-${tp.level}`;
  badge.textContent = t(`lvl${tp.level}`);
  document.title = `${name} · AlgoVerse`;
  $('about-text').textContent = t('d_' + algo);
  $('use-text').textContent = t('use_' + algo);
  $('avoid-text').textContent = t('avoid_' + algo);
  renderCost(tp);
  showListing(algo);
  renderPrereq();
  renderChallenge();
  renderCompare();
  const next = nextTopic(algo, path || undefined);
  const btn = $<HTMLButtonElement>('next');
  btn.disabled = next === undefined;
  btn.textContent = next ? t('next', { name: t('alg_' + next.id) }) : t('lastTopic');
  btn.dataset['topic'] = next?.id ?? '';
  for (const li of $('legend').querySelectorAll<HTMLElement>('li')) {
    // An entry names kinds of topic, or single topics (the trie's word mark), and may leave some topics out.
    const kinds = (li.dataset['kinds'] ?? '').split(' ');
    const except = (li.dataset['except'] ?? '').split(' ');
    li.hidden = (!kinds.includes(kind()) && !kinds.includes(algo)) || except.includes(algo);
  }
}

// The sandbox for learner code: a hidden iframe with an opaque origin, made on first use.
let sandbox: HTMLIFrameElement | null = null;
let sandboxReady: Promise<void> | null = null;
let runId = 0;
let showSolution = false;

function openSandbox(): Promise<void> {
  if (sandboxReady) return sandboxReady;
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.title = 'sandbox';
  frame.hidden = true;
  frame.srcdoc = SANDBOX_DOC;
  sandbox = frame;
  sandboxReady = new Promise((resolve) => {
    const ready = (e: MessageEvent): void => {
      if (e.source === frame.contentWindow && (e.data as { ready?: boolean } | null)?.ready) {
        removeEventListener('message', ready);
        resolve();
      }
    };
    addEventListener('message', ready);
  });
  document.body.append(frame);
  return sandboxReady;
}

type SandboxReply = {
  results?: { ok: boolean; value?: unknown; error?: string }[];
  error?: string;
  timeout?: boolean;
  missing?: boolean;
};

/** Sends code to the sandbox and waits for its answer, or for 5 seconds if the sandbox itself never answers. */
async function runInSandbox(code: string, fn: string, cases: unknown[][]): Promise<SandboxReply> {
  await openSandbox();
  const id = ++runId;
  return new Promise((resolve) => {
    const done = (reply: SandboxReply): void => {
      removeEventListener('message', onReply);
      clearTimeout(timer);
      resolve(reply);
    };
    const onReply = (e: MessageEvent): void => {
      const data = e.data as (SandboxReply & { id?: number }) | null;
      if (e.source === sandbox?.contentWindow && data?.id === id) done(data);
    };
    const timer = setTimeout(() => done({ timeout: true }), 5000);
    addEventListener('message', onReply);
    sandbox?.contentWindow?.postMessage({ id, code, fn, cases }, '*');
  });
}

const json = (v: unknown): string => JSON.stringify(v) ?? 'undefined';

/**
 * Floyd-Warshall: the graph beside its table (above it on narrow stages). The pair being improved is lit, and the
 * node the path now goes through is marked as the candidate.
 */
function drawFloyd(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: DpStep,
  net: Net,
  c: ReturnType<typeof colors>,
): void {
  const nodes: NetStep['nodes'][number][] = net.pos.map(() => 'idle');
  const via = step.say.key === 'tr_dp_fw_via' ? String(step.say.vars?.['k'] ?? '') : '';
  const k = step.reads[0]?.[1] ?? (via ? via.charCodeAt(0) - 65 : -1);
  if (k >= 0) nodes[k] = 'ready';
  if (step.cell) {
    nodes[step.cell[0]] = 'active';
    nodes[step.cell[1]] = 'active';
  }
  const view: NetStep = {
    nodes,
    edges: net.edges.map(() => 'idle'),
    labels: net.pos.map(() => null),
    order: [],
    total: 0,
    round: 0,
    action: 'start',
    message: step.message,
    say: step.say,
  };
  const wide = w >= 620;
  const gw = wide ? w * 0.42 : w;
  const gh = wide ? h : h * 0.4;
  drawNetwork(ctx, gw, gh, view, net, c);
  ctx.save();
  ctx.translate(wide ? gw : 0, wide ? 0 : gh);
  drawTable(ctx, wide ? w - gw : w, wide ? h : h - gh, step, dpTrace, c);
  ctx.restore();
}

/** The compare card: every sort ranked on the current values, and a rival to race. Sorts only. */
function renderCompare(): void {
  const card = $('compare');
  card.hidden = kind() !== 'sort';
  if (card.hidden) {
    rivalTrace = null;
    return;
  }
  const rows = compareSorts(values, SORT_ALGOS);
  const most = Math.max(1, ...rows.map((r) => r.steps));
  const body = $('cmp-rows');
  body.replaceChildren(
    ...rows.map((r) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = r.id === algo ? t('cmpThis', { name: t('alg_' + r.id) }) : t('alg_' + r.id);
      const bar = document.createElement('span');
      bar.className = 'cmp-bar';
      bar.style.width = `${Math.max(2, (100 * r.steps) / most)}%`;
      th.append(bar);
      if (r.id === algo) tr.setAttribute('aria-current', 'true');
      const cells = [r.steps, r.comparisons, r.moves].map((v) => {
        const td = document.createElement('td');
        td.className = 'num';
        td.textContent = String(v);
        return td;
      });
      tr.append(th, ...cells);
      return tr;
    }),
  );
  // The rival: kept when it is still another sort, else the closest competitor in the ranking.
  const others = rows.filter((r) => r.id !== algo);
  if (!others.some((r) => r.id === rivalId)) {
    const mine = rows.findIndex((r) => r.id === algo);
    rivalId = (rows[mine + 1] ?? rows[mine - 1])?.id ?? others[0]?.id ?? '';
  }
  const select = $<HTMLSelectElement>('rival');
  select.replaceChildren(
    ...Object.keys(SORT_ALGOS)
      .filter((id) => id !== algo)
      .map((id) => new Option(t('alg_' + id), id, false, id === rivalId)),
  );
  rivalTrace = SORT_ALGOS[rivalId]?.(values) ?? null;
  drawRival();
}

/** Draws the rival at the same step number as the main view, or at its end if it has finished. */
function drawRival(): void {
  if (!rivalTrace || kind() !== 'sort') return;
  const last = rivalTrace.steps.length - 1;
  const i = Math.min(index, last);
  const step = rivalTrace.steps[i];
  const [ctx, w, h] = fit($<HTMLCanvasElement>('rival-stage'));
  if (ctx && step) drawBars(ctx, w, h, step, colors());
  const vars = { name: t('alg_' + rivalId), i, n: last, c: step?.comparisons ?? 0, m: movesAt(rivalTrace.steps, i) };
  $('rival-status').textContent = i === last ? t('cmpDone', vars) : t('cmpStatus', vars);
}

function renderChallenge(): void {
  const c = challenge(algo);
  const card = $('challenge');
  card.hidden = !c;
  if (!c) return;
  $('ch-prompt').textContent = t('ch_' + c.id);
  $<HTMLTextAreaElement>('ch-code').value = loadCode(c.id) ?? c.starter;
  $('ch-status').textContent = '';
  delete $('ch-status').dataset['state'];
  $('ch-results').replaceChildren();
  $('ch-score').textContent = '';
  showSolution = false;
  renderSolution();
}

function renderSolution(): void {
  const c = challenge(algo);
  const pre = $('ch-solution');
  pre.hidden = !c || !showSolution;
  const code = pre.querySelector('code');
  if (code) code.textContent = c?.solution ?? '';
  $('ch-show').textContent = t(showSolution ? 'chHide' : 'chSolution');
}

async function runChallenge(): Promise<void> {
  const c = challenge(algo);
  if (!c) return;
  const code = $<HTMLTextAreaElement>('ch-code').value;
  saveCode(c.id, code);
  const status = $('ch-status');
  const list = $('ch-results');
  const button = $<HTMLButtonElement>('ch-run');
  button.disabled = true;
  status.textContent = t('chRunning');
  delete status.dataset['state'];
  list.replaceChildren();
  const cases = c.cases(seed);
  const reply = await runInSandbox(code, c.fn, cases);
  button.disabled = false;
  if (challenge(algo) !== c) return;
  if (reply.timeout || reply.error || reply.missing || !reply.results) {
    status.dataset['state'] = 'wrong';
    status.textContent = reply.timeout
      ? t('chTimeout')
      : reply.missing
        ? t('chMissing', { fn: c.fn })
        : t('chError', { e: reply.error ?? '?' });
    return;
  }
  const results: CaseResult[] = check(c, cases, reply.results);
  const passed = results.filter((r) => r.pass).length;
  status.dataset['state'] = passed === results.length ? 'right' : 'wrong';
  status.textContent =
    passed === results.length ? t('chAll', { total: results.length }) : t('chPassed', { n: passed, total: results.length });
  $('ch-score').textContent = `${passed} / ${results.length}`;
  for (const r of results) {
    const li = document.createElement('li');
    li.dataset['pass'] = String(r.pass);
    const call = `${c.fn}(${r.args.map(json).join(', ')})`;
    li.textContent = r.pass
      ? `${call} → ${json(r.got)}`
      : `${call}: ${r.error ? t('chThrew', { e: r.error }) : t('chExpected', { e: json(r.expected), g: json(r.got) })}`;
    list.append(li);
  }
}

/** The topics to study before this one, as buttons that open them, ticked once explored. */
function renderPrereq(): void {
  const box = $('prereq');
  const before = REQUIRES[algo] ?? [];
  box.hidden = before.length === 0;
  box.querySelectorAll('button').forEach((b) => b.remove());
  for (const id of before) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t('alg_' + id);
    b.dataset['done'] = String(explored.has(id));
    if (explored.has(id)) b.setAttribute('aria-label', `${t('alg_' + id)}, ${t('exploredMark')}`);
    b.addEventListener('click', () => selectTopic(id));
    box.append(b);
  }
}

/** The cost table: translated labels for cases, code font for operation names. */
function renderCost(tp: Topic): void {
  const body = document.createElement('tbody');
  const row = (label: string, value: string): void => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    if (label.startsWith('cx_')) {
      th.textContent = t(label);
    } else {
      const code = document.createElement('code');
      code.textContent = label;
      th.append(code);
    }
    const td = document.createElement('td');
    td.textContent = value;
    tr.append(th, td);
    body.append(tr);
  };
  for (const [label, value] of tp.cost) row(label, value);
  if (tp.stable !== undefined) row('cx_stable', t(tp.stable ? 'yes' : 'no'));
  $('cost').replaceChildren(body);
  const note = $('cost-note');
  note.textContent = tp.note ? t(tp.note) : '';
  note.hidden = tp.note === undefined;
}

/** Builds the topic list once per language: one group per category, one button per topic. */
function buildNav(): void {
  const list = $('topic-list');
  list.replaceChildren();
  // With a path, one numbered group in the path's order; without, one group per category.
  const groups: [string, Topic[]][] = path
    ? [[t('path_' + path), PATHS[path].map((id) => topic(id)).filter((x): x is Topic => x !== undefined)]]
    : CATEGORIES.map((cat) => [t('g_' + cat), TOPICS.filter((x) => x.category === cat)]);
  for (const [title, topics] of groups) {
    const group = document.createElement('section');
    group.className = 'nav-group';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const ul = document.createElement(path ? 'ol' : 'ul');
    for (const tp of topics) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'topic-btn';
      b.dataset['topic'] = tp.id;
      const dot = document.createElement('span');
      dot.className = `dot lvl-${tp.level}`;
      dot.title = t(`lvl${tp.level}`);
      const label = document.createElement('span');
      label.className = 'topic-name';
      label.textContent = t('alg_' + tp.id);
      const tick = document.createElement('span');
      tick.className = 'tick';
      tick.setAttribute('aria-hidden', 'true');
      b.append(dot, label, tick);
      b.addEventListener('click', () => selectTopic(tp.id));
      li.append(b);
      ul.append(li);
    }
    group.append(heading, ul);
    list.append(group);
  }
  renderNav();
}

/** Updates the current topic, ticks, search filter and progress bar without rebuilding the list. */
function renderNav(): void {
  const query = $input('search').value;
  const shown = new Set(
    searchTopics(query, (tp) => `${t('alg_' + tp.id)} ${t('d_' + tp.id)} ${t('g_' + tp.category)}`).map((tp) => tp.id),
  );
  for (const b of $('topic-list').querySelectorAll<HTMLButtonElement>('.topic-btn')) {
    const id = b.dataset['topic'] ?? '';
    const li = b.parentElement;
    if (li) li.hidden = !shown.has(id);
    if (id === algo) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
    const done = explored.has(id);
    const tick = b.querySelector('.tick');
    if (tick) tick.textContent = done ? '✓' : '';
    const level = t(`lvl${topic(id)?.level ?? 1}`);
    b.setAttribute('aria-label', `${t('alg_' + id)}, ${level}${done ? `, ${t('exploredMark')}` : ''}`);
  }
  for (const g of $('topic-list').querySelectorAll<HTMLElement>('.nav-group')) {
    g.hidden = g.querySelectorAll('li:not([hidden])').length === 0;
  }
  $('no-results').hidden = shown.size > 0;
  const scope = path ? PATHS[path] : TOPICS.map((tp) => tp.id);
  const n = scope.filter((id) => explored.has(id)).length;
  $('progress-count').textContent = t('progressCount', { n, total: scope.length });
  $('progress-bar').style.width = `${(100 * n) / scope.length}%`;
  renderReview();
}

/** The topics whose recent quiz answers include a wrong one, each a button that opens it on a fresh question. */
function renderReview(): void {
  const ids = toReview(
    quizHistory,
    TOPICS.map((tp) => tp.id),
  );
  $('review').hidden = ids.length === 0;
  const list = $('review-list');
  list.replaceChildren(
    ...ids.map((id) => {
      const recent = quizHistory[id]?.recent ?? [];
      const misses = t('reviewMisses', { n: recent.filter((x) => !x).length, k: recent.length });
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset['topic'] = id;
      const name = document.createElement('span');
      name.textContent = t('alg_' + id);
      const count = document.createElement('span');
      count.className = 'misses';
      // A comma for screen readers, which would otherwise run the name into the count.
      count.textContent = misses;
      const sep = document.createElement('span');
      sep.className = 'sr-only';
      sep.textContent = ', ';
      b.append(name, sep, count);
      b.addEventListener('click', () => {
        selectTopic(id);
        askQuestion();
      });
      const li = document.createElement('li');
      li.append(b);
      return li;
    }),
  );
}

/** Records that the learner played the current topic to its last step. */
function markExplored(id: string): void {
  if (explored.has(id)) return;
  explored.add(id);
  saveExplored(explored);
  renderNav();
}

function openNav(): void {
  document.body.classList.add('nav-open');
  $('menu').setAttribute('aria-expanded', 'true');
}

function closeNav(): void {
  document.body.classList.remove('nav-open');
  $('menu').setAttribute('aria-expanded', 'false');
}

const narrow = (): boolean => matchMedia('(max-width: 880px)').matches;

/** Switches to a topic: rebuilds its trace, updates the lesson and the address bar. */
function selectTopic(id: string): void {
  if (!KIND[id]) return;
  // Two pointers look for a sum, the window has a width, the other searches look for a value: each kind of
  // target gets its own default.
  if (targetKind(algo) !== targetKind(id)) {
    algo = id;
    target = defaultTarget();
  }
  algo = id;
  const url = new URL(location.href);
  url.searchParams.set('alg', algo);
  history.replaceState(null, '', url);
  closeNav();
  syncControls();
  build();
  resetQuiz(false);
  renderNav();
}

function applyTheme(): void {
  if (theme === 'auto') delete document.documentElement.dataset['theme'];
  else document.documentElement.dataset['theme'] = theme;
  const label = t('theme' + theme);
  $('theme').setAttribute('aria-label', label);
  $('theme').title = label;
  render();
}

function togglePlay(): void {
  if (timer !== undefined) {
    stop();
  } else {
    if (index >= totalSteps() - 1) index = 0;
    start();
  }
  render();
}

function goTo(i: number): void {
  stop();
  index = Math.max(0, Math.min(totalSteps() - 1, i));
  render();
}

/** Keyboard shortcuts. Keys typed into a field, or Space and Enter on a focused button, keep their usual meaning. */
function onKey(ev: KeyboardEvent): void {
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
  if (ev.key === 'Escape' && document.body.classList.contains('nav-open')) {
    closeNav();
    $('menu').focus();
    return;
  }
  const el = ev.target instanceof HTMLElement ? ev.target : null;
  const tag = el?.tagName ?? '';
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || el?.isContentEditable) return;
  if (document.querySelector('dialog[open]')) return;
  if (ev.key === '/') {
    ev.preventDefault();
    if (narrow()) openNav();
    $input('search').focus();
    return;
  }
  if (question && answered === null && /^[1-9]$/.test(ev.key)) {
    const choice = question.options[Number(ev.key) - 1];
    if (choice) {
      ev.preventDefault();
      answerQuestion(choice);
    }
    return;
  }
  if (tag === 'BUTTON' && (ev.key === ' ' || ev.key === 'Enter')) return;
  const actions: Record<string, () => void> = {
    ' ': togglePlay,
    ArrowRight: () => goTo(index + 1),
    ArrowLeft: () => goTo(index - 1),
    Home: () => goTo(0),
    End: () => goTo(totalSteps() - 1),
  };
  const act = actions[ev.key];
  if (act) {
    ev.preventDefault();
    act();
  }
}

function syncControls(): void {
  const noSize =
    kind() === 'graph' ||
    kind() === 'dp' ||
    kind() === 'network' ||
    kind() === 'greedy' ||
    kind() === 'forest' ||
    kind() === 'sets' ||
    kind() === 'fenwick' ||
    kind() === 'bloom' ||
    kind() === 'segment' ||
    kind() === 'basics';
  const board = kind() === 'backtrack';
  const rec = kind() === 'calls';
  $input('size').disabled = noSize;
  $('size-field').hidden = noSize;
  // The same slider sets the array size, the board size for N-Queens, or n for the recursion.
  $input('size').min = String(board ? MIN_QUEENS : rec ? 2 : 5);
  $input('size').max = String(board ? MAX_QUEENS : rec ? 7 : 40);
  $('size-label').textContent = t(board ? 'boardSize' : rec ? 'recN' : 'size');
  $('memo-field').hidden = !rec;
  // Typed values and presets: for the topics drawn as bars.
  const arrays = kind() === 'sort' || kind() === 'search';
  $('values-block').hidden = !arrays;
  const valuesIn = $input('values-in');
  if (document.activeElement !== valuesIn && valuesIn.getAttribute('aria-invalid') !== 'true') valuesIn.value = values.join(', ');
  $input('memo').checked = recMemo;
  // The two text fields hold two words for the string tables, or a text and a pattern for KMP.
  const text = algo === 'kmp';
  const huff = algo === 'huffman';
  const words = algo === 'lcs' || algo === 'edit' || text;
  const fields = [
    [
      'word-a',
      huff ? huffText : text ? kmpText : wordA,
      huff || text ? 'textLabel' : 'wordA',
      huff ? MAX_HUFF_TEXT : text ? MAX_TEXT : MAX_WORD,
      words || huff,
    ],
    ['word-b', text ? kmpPattern : wordB, text ? 'patternLabel' : 'wordB', text ? MAX_PATTERN : MAX_WORD, words],
  ] as const;
  for (const [field, value, name, max, shown] of fields) {
    $(`${field}-field`).hidden = !shown;
    $input(field).disabled = !shown;
    $input(field).value = value;
    $input(field).maxLength = max;
    $(`${field}-label`).textContent = t(name);
  }
  // The loop counts never change, so there is no new data to draw for them.
  $('new').hidden = kind() === 'basics' || rec;
  const usesTarget = kind() === 'search' || kind() === 'structure';
  $input('target').disabled = !usesTarget;
  $('target-field').hidden = !usesTarget;
  $input('target').value = String(target);
  $('target-label').dataset['i18n'] = targetKind(algo);
  $('target-label').textContent = t(targetKind(algo));
  $input('size').value = String(board ? queensN : rec ? recN : size);
  $('size-out').textContent =
    kind() === 'graph' ? `${GRID_W} × ${GRID_H}` : board ? `${queensN} × ${queensN}` : String(rec ? recN : size);
}

const targetKind = (id: string): string => (id === 'pair' ? 'targetSum' : id === 'window' ? 'targetWidth' : 'target');

/** The median for a search; for two pointers, the sum of the second smallest and second largest values. */
function defaultTarget(): number {
  const sorted = [...values].sort((a, b) => a - b);
  if (algo === 'pair' && sorted.length >= 2) return (sorted[1] ?? 0) + (sorted.at(-2) ?? 0);
  if (algo === 'window') return Math.min(3, values.length);
  return sorted[Math.floor(sorted.length / 2)] ?? 1;
}

function newData(): void {
  seed++;
  [wordA, wordB] = WORD_PAIRS[(seed - 1) % WORD_PAIRS.length] ?? [wordA, wordB];
  [kmpText, kmpPattern] = KMP_PAIRS[(seed - 1) % KMP_PAIRS.length] ?? [kmpText, kmpPattern];
  huffText = HUFF_TEXTS[(seed - 1) % HUFF_TEXTS.length] ?? huffText;
  values = randomArray(size, seed);
  grid = makeGrid(GRID_W, GRID_H, seed);
  target = defaultTarget();
  syncControls();
  build();
}

/** Uses these values for the array topics: the size follows them, and the search target is their median. */
function useValues(next: number[]): void {
  $input('values-in').setAttribute('aria-invalid', 'false');
  $('values-help').textContent = t('valuesHelp');
  delete $('values-help').dataset['state'];
  values = next;
  size = next.length;
  target = defaultTarget();
  syncControls();
  build();
}

const keyedSpec = (): (typeof KEYED_QUIZZES)[string] | undefined => KEYED_QUIZZES[algo];
const quizzable = (): boolean => kind() === 'sort' || kind() === 'search' || keyedSpec() !== undefined;

function optionLabel(a: string): string {
  if (keyedSpec()) return t('qo_' + a, question?.vars ?? {});
  if (a === 'compare') return t(kind() === 'search' ? 'q_search_compare' : 'q_sort_compare');
  return t('q_' + a);
}

/** Opens the next question: from the step after the last one asked, or from the current step. */
function askQuestion(): void {
  stop();
  const from = question && answered !== null ? question.at + 1 : index;
  const spec = keyedSpec();
  if (spec) {
    if (kind() === 'dp') {
      // A table question names the cell about to be filled by its row and column, as the headers show them.
      const cellOf = (i: number): Vars => {
        const [r, k] = dpTrace.steps[i + 1]?.cell ?? [0, 0];
        return { r: dpTrace.rows[r] ?? '', k: dpTrace.cols[k] ?? '' };
      };
      question = nextKeyedQuestion(spec, dpTrace.steps, from, cellOf);
    } else {
      const steps =
        kind() === 'network'
          ? netTrace.steps
          : kind() === 'greedy'
            ? greedyTrace.steps
            : kind() === 'sets'
              ? ufSteps
              : kind() === 'calls'
                ? recTrace.steps
                : kind() === 'search'
                  ? arrayTrace.steps
                  : demoSteps;
      question = nextKeyedQuestion(spec, steps, from);
    }
  } else {
    question = nextQuestion(arrayTrace.steps, from);
  }
  answered = null;
  hinted = false;
  quizEmpty = question === null;
  if (question) {
    goTo(question.at);
    // Bring the stage into view so the compared bars and the choices are on screen together.
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('.stage-card')?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
  }
  renderQuiz();
  $('quiz-options').querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
}

/** Records the learner's answer, then plays the real next step so the animation shows what happened. */
function answerQuestion(a: string): void {
  if (!question || answered !== null) return;
  answered = a;
  score = record(score, a === question.answer);
  quizHistory = recordAnswer(quizHistory, algo, a === question.answer);
  saveHistory(quizHistory);
  renderNav();
  goTo(question.at + 1);
  renderQuiz();
  $('quiz-start').focus({ preventScroll: true });
}

function resetQuiz(keepScore: boolean): void {
  question = null;
  answered = null;
  hinted = false;
  quizEmpty = false;
  if (!keepScore) score = { asked: 0, right: 0 };
  renderQuiz();
}

function renderQuiz(): void {
  const card = $('quiz');
  card.hidden = !quizzable();
  if (card.hidden) return;
  const tally = score.asked ? t('quizScore', { right: score.right, asked: score.asked }) : '';
  const badge = mastered(quizHistory[algo]) ? t('masteredMark') : '';
  $('quiz-score').textContent = [tally, badge].filter(Boolean).join(' · ');
  const options = $('quiz-options');
  const feedback = $('quiz-feedback');
  const button = $('quiz-start');
  const hint = $('quiz-hint');
  const hintText = $('quiz-hint-text');
  hint.hidden = question === null || answered !== null || hinted;
  hintText.hidden = question === null || !hinted;
  if (question && hinted) {
    hintText.textContent = t(keyedSpec() ? 'qh_' + algo : kind() === 'search' ? 'qh_search' : 'qh_sort', question.vars ?? {});
  }
  options.replaceChildren();
  delete feedback.dataset['state'];
  feedback.textContent = '';
  if (!question) {
    $('quiz-prompt').textContent = t(quizEmpty ? 'quizNone' : keyedSpec() ? 'quizIntroDecide' : 'quizIntro');
    button.textContent = t('quizStart');
    button.hidden = false;
    return;
  }
  const q = question;
  $('quiz-prompt').textContent = keyedSpec() ? t('qp_' + algo, q.vars ?? {}) : t('quizPrompt');
  q.options.forEach((a, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'quiz-option';
    const key = document.createElement('kbd');
    key.textContent = String(i + 1);
    const label = document.createElement('span');
    label.textContent = optionLabel(a);
    b.append(key, label);
    b.disabled = answered !== null;
    if (answered !== null && a === q.answer) b.dataset['state'] = 'right';
    else if (answered !== null && a === answered) b.dataset['state'] = 'wrong';
    b.addEventListener('click', () => answerQuestion(a));
    options.append(b);
  });
  if (answered !== null) {
    const right = answered === q.answer;
    feedback.dataset['state'] = right ? 'right' : 'wrong';
    const label = optionLabel(q.answer);
    // The answer follows a colon, so it starts in lower case in both languages.
    const inline = label.charAt(0).toLocaleLowerCase(lang()) + label.slice(1);
    feedback.textContent = right ? t('quizRight') : t('quizWrong', { answer: inline });
  }
  button.textContent = t('quizNext');
  button.hidden = answered === null;
}

function renderAlgorithms(): void {
  applyStatic();
  buildNav();
  renderLesson();
  applyTheme();
  renderQuiz();
}

function boot(): void {
  setLang(detectLang());
  const want = new URLSearchParams(location.search).get('alg');
  if (want && KIND[want]) algo = want;
  target = defaultTarget();
  applyStatic();
  buildNav();
  applyTheme();
  syncControls();
  build();

  $input('search').addEventListener('input', renderNav);
  $<HTMLSelectElement>('path').value = path;
  $<HTMLSelectElement>('path').addEventListener('change', (ev) => {
    const value = (ev.target as HTMLSelectElement).value;
    path = value === 'beginner' || value === 'intermediate' || value === 'advanced' ? value : '';
    savePath(path);
    buildNav();
    renderLesson();
  });
  $input('search').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      const first = $('topic-list').querySelector<HTMLButtonElement>('li:not([hidden]) .topic-btn');
      first?.click();
    }
  });
  $input('size').addEventListener('input', (ev) => {
    if (kind() === 'backtrack') {
      queensN = Number((ev.target as HTMLInputElement).value);
      syncControls();
      build();
      return;
    }
    if (kind() === 'calls') {
      recN = Number((ev.target as HTMLInputElement).value);
      syncControls();
      build();
      return;
    }
    size = Number((ev.target as HTMLInputElement).value);
    values = randomArray(size, seed);
    target = defaultTarget();
    syncControls();
    build();
  });
  const valuesIn = $input('values-in');
  valuesIn.addEventListener('change', () => {
    const parsed = parseValues(valuesIn.value);
    const help = $('values-help');
    valuesIn.setAttribute('aria-invalid', String(parsed === null));
    help.textContent = t(parsed === null ? 'valuesBad' : 'valuesHelp');
    if (parsed === null) help.dataset['state'] = 'bad';
    else delete help.dataset['state'];
    if (parsed) useValues(parsed);
  });
  // Once the learner leaves the field, it shows the values in use, tidied.
  valuesIn.addEventListener('blur', () => {
    if (valuesIn.getAttribute('aria-invalid') !== 'true') valuesIn.value = values.join(', ');
  });
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-preset]')) {
    button.addEventListener('click', () => {
      if (button.dataset['preset'] === 'random') seed++;
      useValues(presetValues((button.dataset['preset'] ?? 'random') as Preset, Math.max(5, size), seed));
    });
  }
  $input('memo').addEventListener('change', (ev) => {
    recMemo = (ev.target as HTMLInputElement).checked;
    build();
  });
  $input('target').addEventListener('change', (ev) => {
    target = Number((ev.target as HTMLInputElement).value) || 0;
    build();
  });
  // Typed words: letters only, in capitals, nine at most. The table follows each keystroke that leaves a word.
  for (const field of ['word-a', 'word-b'] as const) {
    const input = $input(field);
    input.addEventListener('input', () => {
      if (algo === 'huffman') {
        const value = cleanWord(input.value, MAX_HUFF_TEXT);
        if (!value) return;
        huffText = value;
        build();
        return;
      }
      if (algo === 'kmp') {
        const value = cleanWord(input.value, field === 'word-a' ? MAX_TEXT : MAX_PATTERN);
        if (!value) return;
        if (field === 'word-a') kmpText = value;
        else kmpPattern = value;
        build();
        return;
      }
      const word = cleanWord(input.value);
      if (!word) return;
      if (field === 'word-a') wordA = word;
      else wordB = word;
      build();
    });
    input.addEventListener('change', () => {
      if (algo === 'huffman') input.value = huffText;
      else if (algo === 'kmp') input.value = field === 'word-a' ? kmpText : kmpPattern;
      else input.value = field === 'word-a' ? wordA : wordB;
    });
  }
  $input('scrub').addEventListener('input', (ev) => goTo(Number((ev.target as HTMLInputElement).value)));
  $('new').addEventListener('click', newData);
  $('quiz-start').addEventListener('click', askQuestion);
  $('ch-run').addEventListener('click', () => void runChallenge());
  $<HTMLSelectElement>('rival').addEventListener('change', (ev) => {
    rivalId = (ev.target as HTMLSelectElement).value;
    rivalTrace = SORT_ALGOS[rivalId]?.(values) ?? null;
    drawRival();
  });
  $('ch-show').addEventListener('click', () => {
    showSolution = !showSolution;
    renderSolution();
  });
  $('ch-reset').addEventListener('click', () => {
    const c = challenge(algo);
    if (!c) return;
    forgetCode(c.id);
    renderChallenge();
  });
  $<HTMLTextAreaElement>('ch-code').addEventListener('keydown', (ev) => {
    // Tab indents inside the editor; Escape leaves it, so keyboard users are never trapped.
    if (ev.key === 'Tab' && !ev.shiftKey) {
      ev.preventDefault();
      const area = ev.target as HTMLTextAreaElement;
      area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end');
    } else if (ev.key === 'Escape') {
      (ev.target as HTMLTextAreaElement).blur();
    }
  });
  $('quiz-hint').addEventListener('click', () => {
    hinted = true;
    renderQuiz();
    $('quiz-options').querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
  });
  $('code-copy').addEventListener('click', () => void copyListing());
  $('play').addEventListener('click', togglePlay);
  $('back').addEventListener('click', () => goTo(index - 1));
  $('forward').addEventListener('click', () => goTo(index + 1));
  $('reset').addEventListener('click', () => goTo(0));
  $('next').addEventListener('click', () => {
    const id = $('next').dataset['topic'];
    if (!id) return;
    selectTopic(id);
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  });
  $('menu').addEventListener('click', () => (document.body.classList.contains('nav-open') ? closeNav() : openNav()));
  // A tap outside the open drawer (on the dimmed backdrop) closes it.
  document.addEventListener('click', (ev) => {
    if (!document.body.classList.contains('nav-open')) return;
    const el = ev.target instanceof Node ? ev.target : null;
    if (el && !$('nav').contains(el) && !$('menu').contains(el)) closeNav();
  });
  $('theme').addEventListener('click', () => {
    theme = nextTheme(theme);
    saveTheme(theme);
    applyTheme();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
  addEventListener('keydown', onKey);
  $<HTMLSelectElement>('speed').addEventListener('change', (ev) => {
    interval = SPEEDS[(ev.target as HTMLSelectElement).value] ?? 400;
    if (timer !== undefined) start();
  });
  $('lang').addEventListener('click', () => setLang(lang() === 'en' ? 'fr' : 'en'));
  onLang(() => {
    renderAlgorithms();
    syncControls();
    render();
  });
  addEventListener('resize', render);

  const dlg = $<HTMLDialogElement>('onboard');
  let onboarded = false;
  try {
    onboarded = localStorage.getItem('algoverse:onboarded') !== null;
  } catch {
    // blocked storage: show the welcome each visit rather than fail to boot
  }
  if (!onboarded && typeof dlg.showModal === 'function') {
    dlg.showModal();
    dlg.addEventListener('close', () => {
      try {
        localStorage.setItem('algoverse:onboarded', '1');
      } catch {
        // ignore blocked storage
      }
    });
  }
  // The canvas draws its labels in the web fonts: draw again once they have loaded.
  void document.fonts?.ready.then(render);
  document.body.dataset['ready'] = 'true';
}

boot();
