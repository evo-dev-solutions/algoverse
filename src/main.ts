// Interface: choose an algorithm, replay its recorded trace forwards or backwards, and read what each step does.
import { applyStatic, detectLang, lang, onLang, setLang, t } from './i18n';
import { SEARCHES, SORTS, type ArrayStep, type Trace } from './sorting';
import { LINEAR_SORTS } from './sorting-linear';
import { ADVANCED_SEARCHES } from './search-advanced';
import { GRAPHS, makeGrid, type GraphStep, type GraphTrace, type Grid } from './graphs';
import { randomArray } from './rng';
import { demoCount, runDemo, type DemoKind, type DemoStep } from './structure-demo';
import type { BstNode } from './bst';

type Kind = 'sort' | 'search' | 'graph' | 'structure';

const KIND: Record<string, Kind> = {
  bubble: 'sort',
  insertion: 'sort',
  selection: 'sort',
  merge: 'sort',
  quick: 'sort',
  heap: 'sort',
  counting: 'sort',
  radix: 'sort',
  bucket: 'sort',
  linear: 'search',
  binary: 'search',
  jump: 'search',
  interpolation: 'search',
  exponential: 'search',
  ternary: 'search',
  bfs: 'graph',
  dfs: 'graph',
  dijkstra: 'graph',
  stack: 'structure',
  queue: 'structure',
  list: 'structure',
  hash: 'structure',
  pq: 'structure',
  open: 'structure',
  bst: 'structure',
};

const SORT_ALGOS: Record<string, (input: readonly number[]) => Trace> = { ...SORTS, ...LINEAR_SORTS };
const SEARCH_ALGOS: Record<string, (input: readonly number[], target: number) => Trace> = {
  ...SEARCHES,
  ...ADVANCED_SEARCHES,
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
let index = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let interval = SPEEDS['normal'] ?? 400;

const kind = (): Kind => KIND[algo] ?? 'sort';
const totalSteps = (): number => {
  if (kind() === 'graph') return graphTrace.steps.length;
  if (kind() === 'structure') return demoSteps.length;
  return arrayTrace.steps.length;
};

function colors(): Record<'fg' | 'muted' | 'accent' | 'ok' | 'line' | 'card' | 'bg', string> {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string): string => css.getPropertyValue(n).trim();
  return {
    fg: v('--fg'),
    muted: v('--muted'),
    accent: v('--accent'),
    ok: v('--ok'),
    line: v('--line'),
    card: v('--card'),
    bg: v('--bg'),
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

function drawBars(ctx: CanvasRenderingContext2D, w: number, h: number, step: ArrayStep, c: ReturnType<typeof colors>): void {
  const n = step.values.length;
  if (n === 0) return;
  const max = Math.max(1, ...step.values);
  const slot = w / n;
  const settled = new Set(step.settled);
  const active = new Set(step.active);
  step.values.forEach((v, i) => {
    const bh = Math.max(4, (v / max) * (h - 28));
    ctx.fillStyle = active.has(i) ? c.accent : settled.has(i) ? c.ok : c.muted;
    ctx.globalAlpha = settled.has(i) || active.has(i) ? 1 : 0.55;
    ctx.fillRect(i * slot + slot * 0.12, h - bh, slot * 0.76, bh);
    ctx.globalAlpha = 1;
    if (n <= 24) {
      ctx.fillStyle = c.fg;
      ctx.font = `${Math.min(13, slot * 0.6)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(String(v), i * slot + slot / 2, h - bh - 4 < 12 ? h - bh + 14 : h - bh - 4);
    }
  });
  if (kind() === 'search') {
    const y = h - (target / max) * (h - 28);
    ctx.strokeStyle = c.fg;
    ctx.setLineDash([4, 4]);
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
      ctx.font = `${Math.max(9, cell * 0.28)}px system-ui, sans-serif`;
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
  ctx.font = `bold ${Math.max(11, cell * 0.36)}px system-ui, sans-serif`;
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
  ctx.font = '13px system-ui, sans-serif';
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

  if (which === 'bst') {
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
      tag(w / 2, h / 2, 'empty');
      return;
    }
    const s = Math.min(40, (w / (placed.size + 1)) * 0.8);
    const gap = depth > 0 ? Math.min(70, (h - 70) / depth) : 0;
    const pos = (n: BstNode): { x: number; y: number } => {
      const p = placed.get(n) ?? { i: 0, d: 0 };
      return { x: ((p.i + 1) * w) / (placed.size + 1), y: 30 + p.d * gap };
    };
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 1.5;
    for (const [a, b] of edges) {
      const p = pos(a);
      const q = pos(b);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    for (const n of placed.keys()) {
      const q = pos(n);
      box(q.x - s / 2, q.y - s / 2, s, s, String(n.value), n.value === step.focus);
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
    if (n === 0) tag(w / 2, h / 2, 'empty');
    const levels = Math.floor(Math.log2(Math.max(1, n))) + 1;
    const gap = levels > 1 ? (h - 90) / (levels - 1) : 0;
    const s = Math.min(40, (w / 2 ** (levels - 1)) * 0.6);
    const at = (i: number): { x: number; y: number } => {
      const level = Math.floor(Math.log2(i + 1));
      const k = i - (2 ** level - 1);
      return { x: ((k + 0.5) * w) / 2 ** level, y: 30 + level * gap };
    };
    ctx.strokeStyle = c.muted;
    for (let i = 1; i < n; i++) {
      const p = at((i - 1) >> 1);
      const q = at(i);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    items.forEach((v, i) => {
      const q = at(i);
      box(q.x - s / 2, q.y - s / 2, s, s, String(v), step.active.includes(i));
    });
    return;
  }

  if (which === 'stack') {
    const bw = Math.min(160, w * 0.3);
    const bh = 30;
    const x = w / 2 - bw / 2;
    if (items.length === 0) tag(w / 2, h / 2, 'empty');
    items.forEach((v, i) => {
      const y = h - 16 - (i + 1) * (bh + 4);
      box(x, y, bw, bh, v === null ? '' : String(v), step.active.includes(i));
      if (step.pointers.TOP === i) tag(x + bw + 34, y + bh / 2, 'TOP ←');
    });
    return;
  }

  if (which === 'queue') {
    const n = items.length;
    const sw = Math.min(90, (w - 20) / Math.max(1, n));
    const x0 = w / 2 - (sw * n) / 2;
    const y = h / 2 - 20;
    items.forEach((v, i) => {
      const x = x0 + i * sw;
      box(x, y, sw - 4, 40, v === null ? '' : String(v), step.active.includes(i));
      tag(x + (sw - 4) / 2, y - 14, String(i));
      if (step.pointers.FRONT === i) tag(x + (sw - 4) / 2, y + 60, 'FRONT ↑');
      if (step.pointers.REAR === i) tag(x + (sw - 4) / 2, y + 76, 'REAR ↑');
    });
    return;
  }

  // Linked list: nodes in a row with arrows between them.
  const n = items.length;
  const nw = Math.min(80, (w - 80) / Math.max(1, n));
  const x0 = w / 2 - (nw * n) / 2 + 20;
  const y = h / 2 - 20;
  if (n === 0) tag(w / 2, h / 2, 'empty');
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
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    box.append(dt, dd);
  };
  const total = totalSteps();
  add(t('m_step'), t('stepOf', { n: index + 1, total }));
  if (kind() === 'structure') {
    const step = demoSteps[index];
    add(t('m_items'), String(step ? demoCount(algo as DemoKind, step) : 0));
  } else if (kind() === 'graph') {
    add(t('m_visits'), String(graphTrace.visits));
    add(t('m_cost'), graphTrace.cost === null ? t('none') : String(graphTrace.cost));
    add(t('m_length'), graphTrace.path.length > 0 ? String(graphTrace.path.length - 1) : t('none'));
  } else {
    const step = arrayTrace.steps[index];
    add(t('m_compare'), String(step?.comparisons ?? 0));
    add(t('m_swap'), String(step?.swaps ?? 0));
  }
}

function render(): void {
  const c = colors();
  const canvas = $<HTMLCanvasElement>('stage');
  const [ctx, w, h] = fit(canvas);
  if (ctx) {
    if (kind() === 'graph') {
      const step = graphTrace.steps[index];
      if (step) drawGrid(ctx, w, h, step, c);
    } else if (kind() === 'structure') {
      const step = demoSteps[index];
      if (step) drawStructure(ctx, w, h, step, algo as DemoKind, c);
    } else {
      const step = arrayTrace.steps[index];
      if (step) drawBars(ctx, w, h, step, c);
    }
  }
  renderMeasures();
  const current = demoSteps[index];
  $('explain').textContent = kind() === 'structure' ? (current?.message ?? '') : t(explainKey());
  $('back').toggleAttribute('disabled', index === 0);
  $('forward').toggleAttribute('disabled', index >= totalSteps() - 1);
  $('play').textContent = t(timer ? 'pause' : 'play');
  $('play').setAttribute('aria-pressed', String(timer !== undefined));
}

function stop(): void {
  if (timer !== undefined) clearInterval(timer);
  timer = undefined;
}

function start(): void {
  stop();
  timer = setInterval(() => {
    if (index >= totalSteps() - 1) {
      stop();
    } else {
      index++;
    }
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
    arrayTrace = (SEARCH_ALGOS[algo] ?? SEARCHES.linear)(sorted, target);
  } else if (kind() === 'structure') {
    demoSteps = runDemo(algo as DemoKind, values, target);
  } else {
    graphTrace = GRAPHS[algo as keyof typeof GRAPHS](grid);
  }
  index = 0;
  renderAbout();
  render();
}

function renderAbout(): void {
  $('about-text').textContent = t('d_' + algo);
}

function syncControls(): void {
  $input('size').disabled = kind() === 'graph';
  const usesTarget = kind() === 'search' || kind() === 'structure';
  $input('target').disabled = !usesTarget;
  $('target-field').hidden = !usesTarget;
  $input('target').value = String(target);
  $input('size').value = String(size);
  $('size-out').textContent = kind() === 'graph' ? `${GRID_W} × ${GRID_H}` : String(size);
}

function newData(): void {
  seed++;
  values = randomArray(size, seed);
  grid = makeGrid(GRID_W, GRID_H, seed);
  target = [...values].sort((a, b) => a - b)[Math.floor(size / 2)] ?? values[0] ?? 1;
  syncControls();
  build();
}

function renderAlgorithms(): void {
  applyStatic();
  $('about-text').textContent = t('d_' + algo);
}

function boot(): void {
  setLang(detectLang());
  const want = new URLSearchParams(location.search).get('alg');
  if (want && KIND[want]) algo = want;
  target = [...values].sort((a, b) => a - b)[Math.floor(size / 2)] ?? 1;
  applyStatic();
  $<HTMLSelectElement>('algo').value = algo;
  syncControls();
  build();

  $<HTMLSelectElement>('algo').addEventListener('change', (ev) => {
    algo = (ev.target as HTMLSelectElement).value;
    const url = new URL(location.href);
    url.searchParams.set('alg', algo);
    history.replaceState(null, '', url);
    syncControls();
    build();
  });
  $input('size').addEventListener('input', (ev) => {
    size = Number((ev.target as HTMLInputElement).value);
    values = randomArray(size, seed);
    target = [...values].sort((a, b) => a - b)[Math.floor(size / 2)] ?? 1;
    syncControls();
    build();
  });
  $input('target').addEventListener('change', (ev) => {
    target = Number((ev.target as HTMLInputElement).value) || 0;
    build();
  });
  $('new').addEventListener('click', newData);
  $('play').addEventListener('click', () => {
    if (timer !== undefined) {
      stop();
      render();
    } else {
      if (index >= totalSteps() - 1) index = 0;
      start();
      render();
    }
  });
  $('back').addEventListener('click', () => {
    stop();
    index = Math.max(0, index - 1);
    render();
  });
  $('forward').addEventListener('click', () => {
    stop();
    index = Math.min(totalSteps() - 1, index + 1);
    render();
  });
  $('reset').addEventListener('click', () => {
    stop();
    index = 0;
    render();
  });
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
  if (!localStorage.getItem('algoverse:onboarded') && typeof dlg.showModal === 'function') {
    dlg.showModal();
    dlg.addEventListener('close', () => {
      try {
        localStorage.setItem('algoverse:onboarded', '1');
      } catch {
        // ignore blocked storage
      }
    });
  }
  document.body.dataset['ready'] = 'true';
}

boot();
