// The curriculum: every topic the interface offers, in learning order, with its category, level and costs.
// The navigation, the lesson panel and the "next topic" button all read this list, so it is the single place
// that says what exists. Costs describe the code in this repository, not an idealised version; where the two
// differ, a note says so.

export type Category = 'basics' | 'search' | 'sort' | 'structure' | 'graph' | 'greedy' | 'dp' | 'backtrack' | 'string';

/** 1 beginner, 2 intermediate, 3 advanced. */
export type Level = 1 | 2 | 3;

export interface Topic {
  id: string;
  category: Category;
  level: Level;
  /**
   * Cost table rows as [label, value]. A label starting with 'cx_' is a translation key (best case, space…);
   * any other label is an operation name from the code (push, insert…) and is shown as code.
   */
  cost: [string, string][];
  /** Sorts only: whether equal values keep their input order. */
  stable?: boolean;
  /** Translation key of a note shown under the cost table, when the costs need a caveat. */
  note?: string;
  /** How the stage draws the topic, when it differs from its category: 'network' draws nodes and edges. */
  view?: 'network' | 'forest' | 'sets' | 'calls' | 'fenwick' | 'segment' | 'bloom';
}

/** Categories in the order a learner meets them. */
export const CATEGORIES: readonly Category[] = [
  'basics',
  'search',
  'sort',
  'structure',
  'graph',
  'greedy',
  'dp',
  'backtrack',
  'string',
];

const searchCost = (best: string, avg: string, worst: string): [string, string][] => [
  ['cx_best', best],
  ['cx_avg', avg],
  ['cx_worst', worst],
  ['cx_space', 'O(1)'],
];

const sortCost = (best: string, avg: string, worst: string, space: string): [string, string][] => [
  ['cx_best', best],
  ['cx_avg', avg],
  ['cx_worst', worst],
  ['cx_space', space],
];

const HASH_OP = 'O(1) avg · O(n) worst';

export const TOPICS: readonly Topic[] = [
  // Basics: what "fast" means, measured on loops before any algorithm.
  {
    id: 'growth',
    category: 'basics',
    level: 1,
    cost: [
      ['cx_loop1', 'O(n)'],
      ['cx_loop2', 'O(n²)'],
      ['cx_loophalf', 'O(log n)'],
    ],
    note: 'note_growth',
  },
  {
    id: 'recursion',
    category: 'basics',
    view: 'calls',
    level: 1,
    cost: [
      ['cx_plain', 'O(φⁿ) ≈ O(1.618ⁿ)'],
      ['cx_memo', 'O(n)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_recursion',
  },

  // Searching: the gentlest start, one array and one question.
  { id: 'linear', category: 'search', level: 1, cost: searchCost('O(1)', 'O(n)', 'O(n)') },
  { id: 'binary', category: 'search', level: 1, cost: searchCost('O(1)', 'O(log n)', 'O(log n)') },
  { id: 'jump', category: 'search', level: 2, cost: searchCost('O(1)', 'O(√n)', 'O(√n)') },
  { id: 'exponential', category: 'search', level: 2, cost: searchCost('O(1)', 'O(log n)', 'O(log n)') },
  { id: 'lower', category: 'search', level: 2, cost: searchCost('O(log n)', 'O(log n)', 'O(log n)'), note: 'note_lower' },
  {
    id: 'interpolation',
    category: 'search',
    level: 2,
    cost: searchCost('O(1)', 'O(log log n)', 'O(n)'),
    note: 'note_interp',
  },
  { id: 'ternary', category: 'search', level: 2, cost: searchCost('O(1)', 'O(log n)', 'O(log n)'), note: 'note_ternary' },
  { id: 'pair', category: 'search', level: 2, cost: searchCost('O(1)', 'O(n)', 'O(n)'), note: 'note_pair' },
  { id: 'window', category: 'search', level: 2, cost: searchCost('O(n)', 'O(n)', 'O(n)'), note: 'note_window' },

  // Sorting: from the simple quadratic sorts to divide and conquer, then the non-comparison sorts.
  { id: 'bubble', category: 'sort', level: 1, cost: sortCost('O(n)', 'O(n²)', 'O(n²)', 'O(1)'), stable: true },
  { id: 'selection', category: 'sort', level: 1, cost: sortCost('O(n²)', 'O(n²)', 'O(n²)', 'O(1)'), stable: false },
  { id: 'insertion', category: 'sort', level: 1, cost: sortCost('O(n)', 'O(n²)', 'O(n²)', 'O(1)'), stable: true },
  {
    id: 'shell',
    category: 'sort',
    level: 2,
    cost: sortCost('O(n log n)', '≈ O(n^1.5)', 'O(n²)', 'O(1)'),
    stable: false,
    note: 'note_shell',
  },
  {
    id: 'merge',
    category: 'sort',
    level: 2,
    cost: sortCost('O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)'),
    stable: true,
  },
  {
    id: 'quick',
    category: 'sort',
    level: 2,
    cost: sortCost('O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)'),
    stable: false,
    note: 'note_quick',
  },
  {
    id: 'heap',
    category: 'sort',
    level: 2,
    cost: sortCost('O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)'),
    stable: false,
  },
  {
    id: 'intro',
    category: 'sort',
    level: 3,
    cost: sortCost('O(n log n)', 'O(n log n)', 'O(n log n)', 'O(log n)'),
    stable: false,
    note: 'note_intro',
  },
  {
    id: 'tim',
    category: 'sort',
    level: 3,
    cost: sortCost('O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)'),
    stable: true,
    note: 'note_tim',
  },
  {
    id: 'counting',
    category: 'sort',
    level: 2,
    cost: sortCost('O(n + k)', 'O(n + k)', 'O(n + k)', 'O(n + k)'),
    stable: true,
    note: 'note_counting',
  },
  {
    id: 'radix',
    category: 'sort',
    level: 3,
    cost: sortCost('O(d·(n + 10))', 'O(d·(n + 10))', 'O(d·(n + 10))', 'O(n + 10)'),
    stable: true,
    note: 'note_radix',
  },
  {
    id: 'bucket',
    category: 'sort',
    level: 3,
    cost: sortCost('O(n + k)', 'O(n + k)', 'O(n²)', 'O(n + k)'),
    stable: true,
    note: 'note_bucket',
  },

  // Data structures: linear ones first, then hashing, heaps and trees.
  {
    id: 'stack',
    category: 'structure',
    level: 1,
    cost: [
      ['push', 'O(1)'],
      ['pop', 'O(1)'],
      ['peek', 'O(1)'],
      ['cx_space', 'O(n)'],
    ],
  },
  {
    id: 'queue',
    category: 'structure',
    level: 1,
    cost: [
      ['enqueue', 'O(1)'],
      ['dequeue', 'O(1)'],
      ['cx_space', 'O(capacity)'],
    ],
    note: 'note_queue',
  },
  {
    id: 'deque',
    category: 'structure',
    level: 2,
    cost: [
      ['pushFront / pushBack', 'O(1)'],
      ['popFront / popBack', 'O(1)'],
      ['cx_space', 'O(capacity)'],
    ],
    note: 'note_deque',
  },
  {
    id: 'list',
    category: 'structure',
    level: 1,
    cost: [
      ['insertHead', 'O(1)'],
      ['insertTail', 'O(n)'],
      ['find', 'O(n)'],
      ['delete', 'O(n)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_list',
  },
  {
    id: 'hash',
    category: 'structure',
    level: 2,
    cost: [
      ['set', HASH_OP],
      ['has', HASH_OP],
      ['delete', HASH_OP],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_hash',
  },
  {
    id: 'open',
    category: 'structure',
    level: 2,
    cost: [
      ['set', HASH_OP],
      ['has', HASH_OP],
      ['delete', HASH_OP],
      ['cx_space', 'O(capacity)'],
    ],
    note: 'note_open',
  },
  {
    id: 'pq',
    category: 'structure',
    level: 2,
    cost: [
      ['insert', 'O(log n)'],
      ['extractMin', 'O(log n)'],
      ['peek', 'O(1)'],
      ['cx_space', 'O(n)'],
    ],
  },
  {
    id: 'bst',
    category: 'structure',
    level: 2,
    cost: [
      ['insert', 'O(h)'],
      ['has', 'O(h)'],
      ['delete', 'O(h)'],
      ['inorder', 'O(n)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_bst',
  },
  {
    id: 'avl',
    category: 'structure',
    level: 3,
    cost: [
      ['insert', 'O(log n)'],
      ['has', 'O(log n)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_avl',
  },
  {
    id: 'uf',
    category: 'structure',
    view: 'sets',
    level: 3,
    cost: [
      ['find / union', 'O(α(n))'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_uf',
  },
  {
    id: 'bloom',
    category: 'structure',
    view: 'bloom',
    level: 3,
    cost: [
      ['cx_time', 'O(k)'],
      ['cx_space', 'O(m)'],
    ],
    note: 'note_bloom',
  },
  {
    id: 'fenwick',
    category: 'structure',
    view: 'fenwick',
    level: 3,
    cost: [
      ['add / prefix', 'O(log n)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_fenwick',
  },
  {
    id: 'segment',
    category: 'structure',
    view: 'segment',
    level: 3,
    cost: [
      ['build', 'O(n)'],
      ['min / set', 'O(log n)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_segment',
  },
  {
    id: 'trie',
    category: 'structure',
    level: 2,
    cost: [
      ['insert', 'O(m)'],
      ['has', 'O(m)'],
      ['cx_space', 'O(total letters)'],
    ],
    note: 'note_trie',
  },

  // Graphs: traversal, then weighted shortest paths.
  {
    id: 'bfs',
    category: 'graph',
    level: 2,
    cost: [
      ['cx_time', 'O(V + E)'],
      ['cx_here', 'O(V² + E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_graph',
  },
  {
    id: 'dfs',
    category: 'graph',
    level: 2,
    cost: [
      ['cx_time', 'O(V + E)'],
      ['cx_here', 'O(V² + E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_graph',
  },
  {
    id: 'dijkstra',
    category: 'graph',
    level: 3,
    cost: [
      ['cx_time', 'O((V + E) log V)'],
      ['cx_here', 'O(V² + E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_dijkstra',
  },
  {
    id: 'astar',
    category: 'graph',
    level: 3,
    cost: [
      ['cx_time', 'O((V + E) log V)'],
      ['cx_here', 'O(V² + E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_astar',
  },
  {
    id: 'topo',
    category: 'graph',
    view: 'network',
    level: 2,
    cost: [
      ['cx_time', 'O(V + E)'],
      ['cx_here', 'O(V² + E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_topo',
  },
  {
    id: 'cycle',
    category: 'graph',
    view: 'network',
    level: 2,
    cost: [
      ['cx_time', 'O(V + E)'],
      ['cx_here', 'O(V·E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_cycle',
  },
  {
    id: 'scc',
    category: 'graph',
    view: 'network',
    level: 3,
    cost: [
      ['cx_time', 'O(V + E)'],
      ['cx_here', 'O(V·E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_scc',
  },
  {
    id: 'flow',
    category: 'graph',
    view: 'network',
    level: 3,
    cost: [
      ['cx_time', 'O(V·E²)'],
      ['cx_space', 'O(V + E)'],
    ],
    note: 'note_flow',
  },
  {
    id: 'kruskal',
    category: 'graph',
    view: 'network',
    level: 3,
    cost: [
      ['cx_time', 'O(E log E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_kruskal',
  },
  {
    id: 'prim',
    category: 'graph',
    view: 'network',
    level: 3,
    cost: [
      ['cx_time', 'O(E log V)'],
      ['cx_here', 'O(V² + E·V)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_prim',
  },
  {
    id: 'bellman',
    category: 'graph',
    view: 'network',
    level: 3,
    cost: [
      ['cx_time', 'O(V·E)'],
      ['cx_space', 'O(V)'],
    ],
    note: 'note_bellman',
  },

  // Greedy: one choice at a time, never taken back, and a proof that the choice is safe.
  {
    id: 'activity',
    category: 'greedy',
    level: 2,
    cost: [
      ['cx_time', 'O(n log n)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_activity',
  },
  {
    id: 'huffman',
    category: 'greedy',
    view: 'forest',
    level: 3,
    cost: [
      ['cx_time', 'O(n + k log k)'],
      ['cx_here', 'O(n + k² log k)'],
      ['cx_space', 'O(k)'],
    ],
    note: 'note_huffman',
  },

  // Dynamic programming: a table of smaller answers, filled in order, then read back.
  {
    id: 'fib',
    category: 'dp',
    level: 1,
    cost: [
      ['cx_time', 'O(n)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_fib',
  },
  {
    id: 'coins',
    category: 'dp',
    level: 2,
    cost: [
      ['cx_time', 'O(n·k)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_coins',
  },
  {
    id: 'kadane',
    category: 'dp',
    level: 2,
    cost: [
      ['cx_time', 'O(n)'],
      ['cx_space', 'O(1)'],
    ],
    note: 'note_kadane',
  },
  {
    id: 'lis',
    category: 'dp',
    level: 2,
    cost: [
      ['cx_time', 'O(n²)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_lis',
  },
  {
    id: 'lcs',
    category: 'dp',
    level: 2,
    cost: [
      ['cx_time', 'O(n · m)'],
      ['cx_space', 'O(n · m)'],
    ],
    note: 'note_lcs',
  },
  {
    id: 'edit',
    category: 'dp',
    level: 2,
    cost: [
      ['cx_time', 'O(n · m)'],
      ['cx_space', 'O(n · m)'],
    ],
    note: 'note_lcs',
  },
  {
    id: 'knapsack',
    category: 'dp',
    level: 3,
    cost: [
      ['cx_time', 'O(n · W)'],
      ['cx_space', 'O(n · W)'],
    ],
    note: 'note_knapsack',
  },
  {
    id: 'floyd',
    category: 'dp',
    level: 3,
    cost: [
      ['cx_time', 'O(V³)'],
      ['cx_space', 'O(V²)'],
    ],
    note: 'note_floyd',
  },

  // Backtracking: try, check, undo.
  {
    id: 'queens',
    category: 'backtrack',
    level: 2,
    cost: [
      ['cx_worst', 'O(n!)'],
      ['cx_space', 'O(n)'],
    ],
    note: 'note_queens',
  },

  // Strings: finding a pattern in a text without reading any letter twice in a row of matches.
  {
    id: 'kmp',
    category: 'string',
    level: 3,
    cost: [
      ['cx_time', 'O(n + m)'],
      ['cx_space', 'O(m)'],
    ],
    note: 'note_kmp',
  },
];

const BY_ID = new Map(TOPICS.map((t) => [t.id, t]));

export function topic(id: string): Topic | undefined {
  return BY_ID.get(id);
}

/** The topic after this one in learning order, or undefined for the last one. */
export type PathId = 'beginner' | 'intermediate' | 'advanced';

/**
 * Three learning paths that together cover every topic once. Each path is in the order to study it, and every
 * topic's prerequisites come earlier in its own path or in an easier one.
 */
export const PATHS: Readonly<Record<PathId, readonly string[]>> = {
  beginner: [
    'growth',
    'linear',
    'binary',
    'bubble',
    'selection',
    'insertion',
    'stack',
    'queue',
    'list',
    'bfs',
    'dfs',
    'recursion',
    'fib',
  ],
  intermediate: [
    'lower',
    'pair',
    'window',
    'merge',
    'quick',
    'deque',
    'hash',
    'pq',
    'heap',
    'counting',
    'bst',
    'trie',
    'topo',
    'cycle',
    'dijkstra',
    'activity',
    'coins',
    'kadane',
    'lis',
    'lcs',
    'edit',
    'queens',
  ],
  advanced: [
    'jump',
    'exponential',
    'interpolation',
    'ternary',
    'shell',
    'tim',
    'intro',
    'radix',
    'bucket',
    'open',
    'avl',
    'uf',
    'bloom',
    'fenwick',
    'segment',
    'kruskal',
    'prim',
    'bellman',
    'scc',
    'flow',
    'astar',
    'huffman',
    'knapsack',
    'floyd',
    'kmp',
  ],
};

export const PATH_IDS: readonly PathId[] = ['beginner', 'intermediate', 'advanced'];

/** What to study first: the topics whose ideas a topic builds on. */
export const REQUIRES: Readonly<Record<string, readonly string[]>> = {
  binary: ['linear'],
  jump: ['binary'],
  exponential: ['binary'],
  interpolation: ['binary'],
  ternary: ['binary'],
  pair: ['binary'],
  lower: ['binary'],
  window: ['pair'],
  bubble: ['growth'],
  merge: ['bubble'],
  shell: ['insertion'],
  tim: ['insertion', 'merge'],
  intro: ['quick', 'heap'],
  quick: ['merge'],
  heap: ['pq'],
  counting: ['bubble'],
  radix: ['counting'],
  bucket: ['insertion', 'counting'],
  queue: ['stack'],
  deque: ['queue'],
  list: ['stack'],
  hash: ['list'],
  open: ['hash'],
  pq: ['queue'],
  bst: ['binary'],
  avl: ['bst'],
  trie: ['bst'],
  bfs: ['queue'],
  dfs: ['stack'],
  dijkstra: ['bfs', 'pq'],
  topo: ['bfs'],
  cycle: ['dfs', 'topo'],
  scc: ['cycle'],
  flow: ['bfs', 'kruskal'],
  kruskal: ['bfs', 'uf'],
  uf: ['bst'],
  bloom: ['hash'],
  fenwick: ['heap', 'binary'],
  segment: ['fenwick', 'merge'],
  prim: ['kruskal', 'pq'],
  bellman: ['dijkstra'],
  astar: ['dijkstra'],
  activity: ['merge'],
  huffman: ['pq', 'activity'],
  lcs: ['fib'],
  coins: ['fib', 'activity'],
  lis: ['fib'],
  kadane: ['fib'],
  recursion: ['growth', 'stack'],
  fib: ['recursion'],
  floyd: ['bellman', 'lcs'],
  edit: ['lcs'],
  knapsack: ['lcs'],
  queens: ['dfs'],
  kmp: ['linear'],
};

/** The topic after this one: in the path when one is given and holds it, else in the catalog order. */
export function nextTopic(id: string, path?: PathId): Topic | undefined {
  const list = path && PATHS[path].includes(id) ? PATHS[path] : TOPICS.map((t) => t.id);
  const i = list.indexOf(id);
  return i === -1 ? undefined : topic(list[i + 1] ?? '');
}

/** The path a topic belongs to. */
export function pathOf(id: string): PathId | undefined {
  return PATH_IDS.find((p) => PATHS[p].includes(id));
}

/** Topics whose translated name or description contains every word of the query (case and accents ignored). */
export function searchTopics(query: string, text: (t: Topic) => string): Topic[] {
  const fold = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...TOPICS];
  return TOPICS.filter((t) => {
    const hay = fold(text(t));
    return words.every((w) => hay.includes(w));
  });
}
