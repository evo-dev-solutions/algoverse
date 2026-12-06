// Code listings shown next to the stage: a clean TypeScript version of each algorithm, written to be read.
// A line that does a kind of step ends with a marker such as `// @swap` or `// @tr_dp_lcs_match` (a step's action
// or caption key); the page strips the markers and lights the line that matches the current step. The unit tests
// run every listing on random inputs and check it gives the same result as the traced algorithm, and that every
// step of the trace has a line to light, so the code and the animation cannot drift apart.

export interface Listing {
  /** The function's name, as called in the example. */
  fn: string;
  /** TypeScript source with `@key` markers in trailing comments. */
  source: string;
  /** Example arguments and the result the function returns for them. */
  args: unknown[];
  expected: unknown;
}

type E = { u: number; v: number; w: number };
const sampleEdges: E[] = [
  { u: 0, v: 1, w: 3 },
  { u: 1, v: 2, w: 1 },
  { u: 0, v: 2, w: 2 },
  { u: 2, v: 3, w: 4 },
  { u: 1, v: 3, w: 5 },
];

export const LISTINGS: Record<string, Listing> = {
  linear: {
    fn: 'linearSearch',
    args: [[7, 3, 9, 4], 9],
    expected: 2,
    source: `/** The index of target in values, or -1. Looks at each position in turn. */
function linearSearch(values: number[], target: number): number {
  for (let i = 0; i < values.length; i++) {
    if (values[i] === target) { // @compare
      return i; // @found
    }
  }
  return -1; // not there @miss
}`,
  },
  binary: {
    fn: 'binarySearch',
    args: [[3, 4, 7, 9, 12], 9],
    expected: 3,
    source: `/** values must be sorted. Returns an index of target, or -1. */
function binarySearch(values: number[], target: number): number {
  let lo = 0;
  let hi = values.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; // the middle of what is left
    const v = values[mid]; // @compare
    if (v === target) return mid; // @found
    if (v < target) lo = mid + 1; // the target can only be to the right
    else hi = mid - 1; // or to the left
  }
  return -1; // nothing left to look at @miss
}`,
  },
  bubble: {
    fn: 'bubbleSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function bubbleSort(a: number[]): number[] {
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (a[j + 1] < a[j]) { // @compare
        [a[j], a[j + 1]] = [a[j + 1], a[j]]; // @swap
        swapped = true;
      }
    }
    // a[end] now holds the largest value left: it is in place.
    if (!swapped) break; // a pass with no swap: already sorted
  }
  return a; // @done
}`,
  },
  insertion: {
    fn: 'insertionSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function insertionSort(a: number[]): number[] {
  for (let i = 1; i < a.length; i++) {
    // Slide a[i] left while the value before it is larger.
    for (let j = i; j > 0 && a[j] < a[j - 1]; j--) { // @compare
      [a[j - 1], a[j]] = [a[j], a[j - 1]]; // @swap
    }
  }
  return a; // @done
}`,
  },
  selection: {
    fn: 'selectionSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function selectionSort(a: number[]): number[] {
  for (let i = 0; i < a.length; i++) {
    let min = i; // the smallest value seen so far in a[i..]
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[min]) min = j; // @compare
    }
    [a[i], a[min]] = [a[min], a[i]]; // it goes to position i @swap
  }
  return a; // @done
}`,
  },
  merge: {
    fn: 'mergeSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function mergeSort(a: number[], lo = 0, hi = a.length): number[] {
  if (hi - lo < 2) return a; // one value is already sorted
  const mid = (lo + hi) >> 1;
  mergeSort(a, lo, mid);
  mergeSort(a, mid, hi);
  // Merge the two sorted halves back into a[lo..hi).
  const left = a.slice(lo, mid);
  const right = a.slice(mid, hi);
  let i = 0;
  let j = 0;
  let k = lo;
  while (i < left.length && j < right.length) {
    const takeRight = right[j] < left[i]; // ties take the left value: stable @compare
    a[k++] = takeRight ? right[j++] : left[i++]; // @write
  }
  while (i < left.length) a[k++] = left[i++]; // copy what is left of either half @restLeft
  while (j < right.length) a[k++] = right[j++]; // @restRight
  return a; // @done
}`,
  },
  quick: {
    fn: 'quickSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function quickSort(a: number[], lo = 0, hi = a.length - 1): number[] {
  if (lo >= hi) return a;
  const pivot = a[hi]; // this version takes the last value as the pivot
  let i = lo; // a[lo..i) holds the values smaller than the pivot
  for (let j = lo; j < hi; j++) {
    if (a[j] < pivot) { // @compare
      [a[i], a[j]] = [a[j], a[i]]; // @swap
      i++;
    }
  }
  [a[i], a[hi]] = [a[hi], a[i]]; // the pivot lands in its final place @pivot
  quickSort(a, lo, i - 1);
  quickSort(a, i + 1, hi);
  return a; // @done
}`,
  },
  heap: {
    fn: 'heapSort',
    args: [[5, 2, 9, 1]],
    expected: [1, 2, 5, 9],
    source: `function heapSort(a: number[]): number[] {
  const n = a.length;
  // Build a max-heap: every parent at least as large as its children.
  for (let start = Math.floor((n - 2) / 2); start >= 0; start--) siftDown(a, start, n - 1);
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]]; // the largest value goes to the end @extract
    siftDown(a, 0, end - 1);
  }
  return a; // @done
}

function siftDown(a: number[], root: number, end: number): void {
  for (;;) {
    let child = 2 * root + 1;
    if (child > end) return;
    if (child + 1 <= end && a[child] < a[child + 1]) child++; // the larger child @compare
    if (a[root] >= a[child]) return; // the parent is not smaller: done @parent
    [a[root], a[child]] = [a[child], a[root]]; // @swap
    root = child;
  }
}`,
  },
  lcs: {
    fn: 'lcs',
    args: ['KITTEN', 'SITTING'],
    expected: 'ITTN',
    source: `/** The longest common subsequence of a and b. */
function lcs(a: string, b: string): string {
  // t[i][j]: its length for the first i letters of a and the first j of b.
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0)); // @tr_dp_lcs_base
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) t[i][j] = t[i - 1][j - 1] + 1; // @tr_dp_lcs_match
      else t[i][j] = Math.max(t[i - 1][j], t[i][j - 1]); // @tr_dp_lcs_skip
    }
  }
  // Walk back from the corner to rebuild the letters themselves.
  let s = '';
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      s = a[i - 1] + s; // a shared letter: it is in the answer @tr_dp_lcs_take
      i--;
      j--;
    } else if (t[i - 1][j] >= t[i][j - 1]) i--; // the value came from above @tr_dp_lcs_up
    else j--; // or from the left @tr_dp_lcs_left
  }
  return s; // @tr_dp_lcs_done @tr_dp_lcs_none
}`,
  },
  edit: {
    fn: 'editDistance',
    args: ['KITTEN', 'SITTING'],
    expected: ['replace K with S', 'replace E with I', 'insert G'],
    source: `/** The fewest one-letter edits that turn a into b; their number is the edit distance. */
function editDistance(a: string, b: string): string[] {
  // t[i][j]: fewest edits from the first i letters of a to the first j of b.
  const t = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)), // @tr_dp_ed_base
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) t[i][j] = t[i - 1][j - 1]; // @tr_dp_ed_same
      else t[i][j] = 1 + Math.min(t[i - 1][j - 1], t[i - 1][j], t[i][j - 1]); // @tr_dp_ed_diff
    }
  }
  // Walk back from the corner to list the edits, last letters first.
  const edits: string[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    const diagonal = i > 0 && j > 0 ? t[i - 1][j - 1] : Infinity;
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && t[i][j] === diagonal) {
      i--; // the same letter: nothing to do @tr_dp_ed_keep
      j--;
    } else if (t[i][j] === diagonal + 1) {
      edits.unshift(\`replace \${a[i - 1]} with \${b[j - 1]}\`); // @tr_dp_ed_replace
      i--;
      j--;
    } else if (i > 0 && t[i][j] === t[i - 1][j] + 1) {
      edits.unshift(\`delete \${a[i - 1]}\`); // @tr_dp_ed_delete
      i--;
    } else {
      edits.unshift(\`insert \${b[j - 1]}\`); // @tr_dp_ed_insert
      j--;
    }
  }
  return edits; // @tr_dp_ed_done
}`,
  },
  knapsack: {
    fn: 'knapsack',
    args: [
      [
        { w: 3, v: 6 },
        { w: 4, v: 8 },
        { w: 1, v: 8 },
        { w: 4, v: 6 },
      ],
      8,
    ],
    expected: [1, 2, 3],
    source: `/** Which items (numbered from 1) to take for the best value within capacity. */
function knapsack(items: { w: number; v: number }[], capacity: number): number[] {
  // t[i][c]: the best value using the first i items with room c.
  const t = Array.from({ length: items.length + 1 }, () => new Array<number>(capacity + 1).fill(0)); // @tr_dp_ks_base
  for (let i = 1; i <= items.length; i++) {
    const { w, v } = items[i - 1];
    for (let c = 1; c <= capacity; c++) {
      if (w > c) t[i][c] = t[i - 1][c]; // it does not fit @tr_dp_ks_nofit
      else t[i][c] = Math.max(t[i - 1][c], t[i - 1][c - w] + v); // leave it or take it @tr_dp_ks_best
    }
  }
  // Walk back up: a value that differs from the row above means item i was taken.
  const chosen: number[] = [];
  let c = capacity;
  for (let i = items.length; i > 0; i--) {
    if (t[i][c] === t[i - 1][c]) continue; // the same as without item i: it stays out @tr_dp_ks_skip
    chosen.unshift(i); // @tr_dp_ks_take
    c -= items[i - 1].w; // its weight leaves less room for the rest
  }
  return chosen; // @tr_dp_ks_done @tr_dp_ks_empty
}`,
  },
  queens: {
    fn: 'queens',
    args: [4],
    expected: [1, 3, 0, 2],
    source: `/** The first way to place n queens, as one column per row, or null if there is none. */
function queens(n: number): number[] | null {
  const cols: number[] = []; // cols[r]: the column of the queen in row r
  const safe = (r: number, c: number): boolean =>
    cols.every((qc, q) => qc !== c && Math.abs(qc - c) !== r - q); // no shared column or diagonal
  let r = 0;
  let c = 0;
  while (r >= 0 && r < n) {
    if (c >= n) {
      // No safe column left in this row: take back the queen above and move it right.
      r--; // @back
      if (r >= 0) c = cols.pop()! + 1;
      continue;
    }
    if (!safe(r, c)) { // @try @conflict
      c++;
      continue;
    }
    cols.push(c); // @place
    r++;
    c = 0;
  }
  return r === n ? cols : null; // @solved @none
}`,
  },
  kmp: {
    fn: 'kmp',
    args: ['ABABDABACDABABCABAB', 'ABABCABAB'],
    expected: [10],
    source: `/** Every start position of pattern in text, by Knuth–Morris–Pratt. */
function kmp(text: string, pattern: string): number[] {
  // lps[i]: the longest proper prefix of pattern[0..i] that is also a suffix of it.
  const lps = new Array<number>(pattern.length).fill(0); // lps[0] is always 0 @tr_kmp_first
  let len = 0; // the length of the prefix that matches so far
  let i = 1;
  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      len++;
      lps[i] = len; // the prefix grows by one letter @tr_kmp_extend
      i++;
    } else if (len > 0) {
      len = lps[len - 1]; // try the next shorter prefix @tr_kmp_fallback
    } else {
      lps[i] = 0; // no prefix fits @tr_kmp_zero
      i++;
    }
  }
  const found: number[] = [];
  let t = 0; // t walks the text and never moves back
  let j = 0; // j letters of the pattern match so far
  while (t < text.length) { // @tr_kmp_search
    if (text[t] === pattern[j]) { // @tr_kmp_match
      t++;
      j++;
      if (j === pattern.length) { // @tr_kmp_found
        found.push(t - j);
        j = lps[j - 1];
      }
    } else if (j > 0) j = lps[j - 1]; // slide the pattern @tr_kmp_slide
    else t++; // @tr_kmp_step
  }
  return found; // @tr_kmp_done
}`,
  },
  topo: {
    fn: 'topoSort',
    args: [4, sampleEdges.map(({ u, v }) => ({ u, v }))],
    expected: [0, 1, 2, 3],
    source: `/** An order of nodes 0..n-1 where every edge u → v has u first (Kahn). */
function topoSort(n: number, edges: { u: number; v: number }[]): number[] {
  const indeg = new Array<number>(n).fill(0);
  for (const e of edges) indeg[e.v]++; // arrows coming into each node
  const ready = indeg.flatMap((d, i) => (d === 0 ? [i] : []));
  const order: number[] = [];
  while (ready.length) {
    ready.sort((a, b) => a - b); // ties go to the earlier name
    const u = ready.shift()!;
    order.push(u); // @tr_topo_take
    for (const e of edges) {
      if (e.u !== u) continue;
      indeg[e.v]--; // @tr_topo_edge
      if (indeg[e.v] === 0) ready.push(e.v); // @tr_topo_ready
    }
  }
  return order; // @tr_topo_done
}`,
  },
  kruskal: {
    fn: 'kruskal',
    args: [4, sampleEdges],
    expected: [
      { u: 1, v: 2, w: 1 },
      { u: 0, v: 2, w: 2 },
      { u: 2, v: 3, w: 4 },
    ],
    source: `type Edge = { u: number; v: number; w: number };

/** The edges of a minimum spanning tree of nodes 0..n-1 (Kruskal, with union-find). */
function kruskal(n: number, edges: Edge[]): Edge[] {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x]))); // path compression
  const tree: Edge[] = [];
  for (const e of [...edges].sort((a, b) => a.w - b.w)) {
    if (tree.length === n - 1) break;
    const a = find(e.u);
    const b = find(e.v);
    if (a === b) continue; // same group: it would close a loop @tr_kr_skip
    parent[a] = b; // join the two groups @tr_kr_keep
    tree.push(e);
  }
  return tree; // @tr_mst_done
}`,
  },
  prim: {
    fn: 'prim',
    args: [4, sampleEdges],
    expected: [
      { u: 0, v: 2, w: 2 },
      { u: 1, v: 2, w: 1 },
      { u: 2, v: 3, w: 4 },
    ],
    source: `type Edge = { u: number; v: number; w: number };

/** The edges of a minimum spanning tree, grown from node 0 (Prim). */
function prim(n: number, edges: Edge[]): Edge[] {
  const key = new Array<number>(n).fill(Infinity); // the cheapest known edge into each node
  const via = new Array<Edge | null>(n).fill(null);
  const inTree = new Array<boolean>(n).fill(false);
  const tree: Edge[] = [];
  key[0] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1; // the cheapest node not yet in the tree
    for (let i = 0; i < n; i++) if (!inTree[i] && key[i] < Infinity && (u < 0 || key[i] < key[u])) u = i;
    if (u < 0) break;
    inTree[u] = true; // @tr_pr_first
    if (via[u]) tree.push(via[u]!); // @tr_pr_take
    for (const e of edges) {
      if (e.u !== u && e.v !== u) continue;
      const x = e.u === u ? e.v : e.u;
      if (inTree[x] || e.w >= key[x]) continue;
      key[x] = e.w; // a cheaper way to reach x @tr_pr_update
      via[x] = e;
    }
  }
  return tree; // @tr_mst_done
}`,
  },
};

export interface Parsed {
  /** The lines as shown, markers removed. */
  lines: string[];
  /** Line index for each marker key. */
  marks: Map<string, number>;
}

/** Strips the `@key` markers from trailing comments and records which line each key points at. */
export function parseListing(source: string): Parsed {
  const marks = new Map<string, number>();
  const lines = source.split('\n').map((raw, i) => {
    const at = raw.indexOf(' // ');
    if (at < 0 || !/@\w/.test(raw.slice(at))) return raw;
    const code = raw.slice(0, at);
    const comment = raw.slice(at + 4);
    for (const m of comment.matchAll(/@(\w+)/g)) if (m[1] && !marks.has(m[1])) marks.set(m[1], i);
    const words = comment.replace(/@\w+/g, '').trim();
    return words ? `${code} // ${words}` : code;
  });
  return { lines, marks };
}

/** The line to light for a step, from its most specific key to its most general; null if none applies. */
export function lineFor(parsed: Parsed, keys: readonly (string | undefined)[]): number | null {
  for (const k of keys) {
    if (k === undefined) continue;
    const line = parsed.marks.get(k);
    if (line !== undefined) return line;
  }
  return null;
}

/** The keys a step can light a line by, most specific first: its tag, its caption key, then its action. */
export function stepKeys(step: { action: string; tag?: string; say?: { key: string } }): (string | undefined)[] {
  return [step.tag, step.say?.key, step.action];
}

export type TokenKind = 'kw' | 'num' | 'str' | 'com' | 'fn' | 'plain';

const KEYWORDS = new Set([
  'function',
  'return',
  'const',
  'let',
  'for',
  'while',
  'if',
  'else',
  'continue',
  'break',
  'new',
  'of',
  'type',
  'null',
  'true',
  'false',
  'void',
  'number',
  'string',
  'boolean',
]);

/** Splits one line of TypeScript into tokens for colouring: keywords, numbers, strings, comments, calls. */
export function tokenize(line: string): { text: string; kind: TokenKind }[] {
  const out: { text: string; kind: TokenKind }[] = [];
  const re =
    /(\/\/.*$|\/\*.*?\*\/|\/\*.*$|`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*')|(\b\d+\b)|([A-Za-z_$][\w$]*)(\s*\()?|([^\w$'`/]+|[\s\S])/g;
  for (const m of line.matchAll(re)) {
    const [whole, str, num, word, call, other] = m;
    if (str !== undefined) out.push({ text: str, kind: str.startsWith('/') ? 'com' : 'str' });
    else if (num !== undefined) out.push({ text: num, kind: 'num' });
    else if (word !== undefined) {
      out.push({ text: word, kind: KEYWORDS.has(word) ? 'kw' : call ? 'fn' : 'plain' });
      if (call) out.push({ text: call, kind: 'plain' });
    } else if (other !== undefined) out.push({ text: other, kind: 'plain' });
    else out.push({ text: whole, kind: 'plain' });
  }
  return out;
}

/** Shows a value the way the example line prints it: arrays in brackets, objects with their fields, text quoted. */
export function show(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(show).join(', ')}]`;
  if (typeof value === 'string') return `'${value}'`;
  if (value && typeof value === 'object') {
    return `{ ${Object.entries(value)
      .map(([k, v]) => `${k}: ${show(v)}`)
      .join(', ')} }`;
  }
  return String(value);
}
