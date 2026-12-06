// Interface: choose an algorithm, replay its recorded trace forwards or backwards, and read what each step does.
import { applyStatic, detectLang, lang, onLang, setLang, t } from './i18n';
import { SEARCHES, SORTS, type ArrayStep, type Trace } from './sorting';
import { LINEAR_SORTS } from './sorting-linear';
import { ADVANCED_SEARCHES } from './search-advanced';
import { GRAPHS, makeGrid, type GraphStep, type GraphTrace, type Grid } from './graphs';
import { randomArray } from './rng';

type Kind = 'sort' | 'search' | 'graph';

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
let index = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let interval = SPEEDS['normal'] ?? 400;

const kind = (): Kind => KIND[algo] ?? 'sort';
const totalSteps = (): number => (kind() === 'graph' ? graphTrace.steps.length : arrayTrace.steps.length);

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
  if (kind() === 'graph') {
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
    } else {
      const step = arrayTrace.steps[index];
      if (step) drawBars(ctx, w, h, step, c);
    }
  }
  renderMeasures();
  $('explain').textContent = t(explainKey());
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
  $input('target').disabled = kind() !== 'search';
  $('target-field').hidden = kind() !== 'search';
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
