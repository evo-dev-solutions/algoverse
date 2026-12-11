// Text for the later chapters (dynamic programming, backtracking, strings): topic names, lessons, costs, legends and fields.
// Merged into DICTS in strings.ts, so the i18n tests check that English and French have the same keys.

export const CHAPTER_STRINGS: Record<'en' | 'fr', Record<string, string>> = {
  en: {
    g_dp: 'Dynamic programming',
    alg_lcs: 'Longest common subsequence',
    alg_edit: 'Edit distance',
    alg_knapsack: '0/1 knapsack',
    d_lcs:
      'Find the longest series of letters found in both words in the same order, not necessarily side by side. Each cell answers the question for two shorter beginnings, so every answer is built from smaller ones already in the table.',
    d_edit:
      'Count the fewest one-letter changes (insert, delete or replace) that turn one word into the other. Each cell takes the cheapest of three smaller cases; the traceback then lists the edits themselves.',
    d_knapsack:
      'Pick items so their total weight w fits the bag and their total value v is as high as possible. Each item is taken whole or left out. Each row adds one item; each column is one capacity.',
    use_lcs: 'Comparing two versions of a text (diff tools), aligning DNA, spotting copied passages.',
    avoid_lcs: 'The inputs are long: the table holds n × m numbers. If you only need the length, keep two rows.',
    use_edit: 'Spell checkers and “did you mean”, fuzzy search, measuring how far apart two strings are.',
    avoid_edit:
      'You compare one word with a whole dictionary: index the words first (a BK-tree or a trie) so most are never compared.',
    use_knapsack: 'Budget choices with whole items: which tasks fit in a sprint, which files fit on a disk.',
    avoid_knapsack: 'The capacity is huge or not a whole number: the table has one column per unit of capacity.',
    note_lcs: 'n and m are the lengths of the two words. Every cell is filled, so the best and worst cases cost the same.',
    note_knapsack:
      'n is the number of items and W the capacity. The cost grows with the size of W itself, not with its number of digits, which is why it is called pseudo-polynomial.',
    m_cells: 'Cells filled',
    m_answer: 'Answer',
    legend_dp_cell: 'Current cell',
    legend_dp_read: 'Read to compute it',
    legend_dp_path: 'Traceback',
    legend_dp_pick: 'Part of the answer',
    wordA: 'First word',
    wordB: 'Second word',

    g_backtrack: 'Backtracking',
    g_greedy: 'Greedy algorithms',
    g_basics: 'Fundamentals',
    alg_fib: 'Fibonacci numbers',
    d_fib:
      'The gentlest dynamic programming: F(n) = F(n−1) + F(n−2). Plain recursion computes the same values again and again; a table computes each one once, from the left, reading the two cells before it.',
    use_fib:
      'Learning the idea every table here uses: name the smaller answers, find the order that has them ready, store each once. The same shape counts ways to climb stairs or tile a strip.',
    avoid_fib:
      'You only need the last value: keep two numbers instead of a table, O(1) space. For huge n, matrix powers reach F(n) in O(log n) steps.',
    alg_kadane: 'Maximum subarray (Kadane)',
    d_kadane:
      'The run of neighbouring values with the largest sum, say the best stretch of days in a list of gains and losses. One pass is enough: the best run ending at a value either extends the best run ending just before, if that run sums to more than 0, or starts again from the value. The largest of these cells is the answer.',
    use_kadane:
      'The best stretch in a series of gains and losses: profit over consecutive days, the brightest strip of an image row, a signal’s strongest burst.',
    avoid_kadane:
      'The values need not be neighbours: then take every value above 0. Or you need the best stretch of a fixed length: use a sliding window.',
    note_kadane:
      'The page keeps the whole row so you can see it; the algorithm itself needs only two numbers, the best run ending here and the best seen so far, so it runs in O(1) extra memory.',
    alg_lis: 'Longest increasing subsequence',
    d_lis:
      'Keep as many values as possible, in their order, so that each kept value is larger than the one before. Cell i holds the longest such run ending with value i: it extends the longest run ending on a smaller earlier value. The longest cell, traced back, gives the values.',
    use_lis:
      'Longest trend in a series (prices, scores), the fewest moves to sort by taking items out, stacking boxes or nesting envelopes, and as a step of diff tools (patience diff).',
    avoid_lis: 'Long inputs: the O(n log n) method keeps, for each length, the smallest value that can end a run of that length.',
    note_lis:
      'Each cell reads every earlier cell, hence n(n − 1)/2 reads. Keeping the smallest end for each length and searching it by halving gives O(n log n).',
    alg_coins: 'Coin change (fewest coins)',
    d_coins:
      'Make an amount with as few coins as possible. Cell a holds the fewest coins for the amount a: try each coin as the last one and add one to the best for what is left. Then follow the chosen coins back from the full amount.',
    use_coins:
      'Change and payments in any coin system; more widely, the fewest steps to a target when each step has a fixed size: cutting stock, resource units, game moves.',
    avoid_coins:
      'The coins are like euros or dollars (1, 2, 5, 10…): there largest coin first is already optimal and needs no table.',
    note_coins:
      'n is the amount and k the number of coin values. With coins 1, 3, 4, largest first makes 6 as 4 + 1 + 1, while the table finds 3 + 3: a greedy choice is only safe when it can be proved, as for activity selection.',
    note_fib: 'Plain recursion makes 2·F(n+1) − 1 calls, which grows like 1.618ⁿ; the table makes n − 1 additions.',
    alg_floyd: 'Floyd-Warshall (all pairs)',
    d_floyd:
      'The cheapest cost between every pair of nodes at once. The table starts with the direct edges; then, for each node k in turn, every pair may route through k when that is cheaper. After the last k, every path has had every possible stop. Negative weights are fine without a negative loop.',
    use_floyd: 'Small dense graphs where every pair matters: distance tables between cities, reachability, routing tables.',
    avoid_floyd:
      'Large graphs, or one start only: V³ grows fast. Run Dijkstra (no negative weights) or Bellman-Ford from the start you need.',
    note_floyd:
      'Three nested loops over the nodes, k outermost: the order matters, because a path through k may itself use any node before k. The graph here is the same kind as Bellman-Ford’s: directed, some weights negative, no loop.',
    d_intro:
      'What C++’s std::sort does. Quicksort is fast on average but quadratic when its pivots keep landing at one end, as on sorted input with the last value as pivot. IntroSort gives quicksort a budget of 2·⌊log2 n⌋ splits; a range still unsorted when the budget runs out is finished by heap sort, which is n log n whatever the order. Ranges of four values or fewer go to insertion sort. Try the “sorted” values to see heap sort take over.',
    use_intro: 'A fast general sort in place, with a guaranteed worst case: the default sort of C++, and of .NET’s Array.Sort.',
    avoid_intro: 'Equal values must keep their order: it is not stable. Use merge sort or Timsort.',
    note_intro:
      'Real implementations pick the pivot as the median of three values and use insertion sort on ranges of about 16; here the pivot is the last value, as in the quicksort topic, so that sorted input shows the switch to heap sort.',
    d_tim:
      'What Python and Java use to sort objects. Insertion sort is quick on a few values, merge sort on many, so Timsort does both: it sorts short runs of 4 values by insertion, then merges neighbouring runs, 4 + 4 into 8, 8 + 8 into 16, until one run is left. Watch the first phase swap inside small blocks, then the second write values back in order.',
    use_tim:
      'General-purpose sorting where equal values must keep their order, and where real data often arrives partly sorted: it is the default sort of Python, Java (for objects) and V8.',
    avoid_tim: 'Memory is tight: the merges need a buffer up to half the array. Heap sort sorts in place.',
    note_tim:
      'Simplified here: runs have a fixed size of 4 and are merged in fixed pairs. Real Timsort uses runs of 32 to 64, first looks for runs already in order (so a sorted array costs only n − 1 comparisons, O(n), where this version still merges), keeps a stack of runs with balance rules, and “gallops” when one side keeps winning a merge.',
    d_shell:
      'Insertion sort, but first on values far apart. With a gap of n/2, then n/4, down to 1, each pass sorts the values that are gap places apart, so small values jump a long way in one swap. The last pass, with gap 1, is a plain insertion sort on an almost sorted array, which is fast.',
    use_shell: 'Sorting in place with little code and no recursion, on small or medium arrays: embedded code, simple libraries.',
    avoid_shell: 'You need a guaranteed O(n log n), or a stable sort: use merge sort or heap sort.',
    note_shell:
      'The cost depends on the gaps. Halving from n/2, as here, is Shell’s original choice and can reach O(n²); better gap lists (Ciura’s, or 1, 4, 13, 40…) bring the average down to about n^1.25.',
    alg_growth: 'How work grows (Big O)',
    d_growth:
      'Before any algorithm: what makes code slow as data grows. Three loops are run for n = 2 to 64, and the chart counts how many times each body runs. Doubling n doubles one loop, quadruples a loop inside a loop, and adds a single step to a loop that halves n. Big O names that growth and ignores the constant details.',
    use_growth:
      'Choosing between two ways to do something on data that will grow: the slower-growing one wins once n is large, whatever the machine.',
    avoid_growth: 'n stays tiny (a handful of items): constant costs dominate, and the simplest code is usually the best choice.',
    note_growth:
      'The counts are real: the page runs each loop and counts its body. O(n²) means the work grows like n × n, not that it is exactly n²; O(log n) is how many times n can be halved.',
    cx_loop1: 'One loop',
    cx_loop2: 'Loop in a loop',
    cx_loophalf: 'Halving loop',
    legend_cx_lin: 'One loop: n',
    legend_cx_quad: 'Loop in a loop: n²',
    legend_cx_log: 'Halving loop: log n',
    alg_activity: 'Activity selection',
    d_activity:
      'Fit as many activities as possible into one room, with no two overlapping. Sort them by end time, then go down the list and keep each one that starts once the last kept one is over. The vertical line marks when the room is free again.',
    use_activity:
      'Booking one resource for as many requests as possible: a meeting room, a machine, a runway, a single CPU running whole jobs.',
    avoid_activity:
      'Activities have different values, or several rooms are available: the earliest-finish rule no longer gives the best answer (weighted intervals need dynamic programming).',
    note_activity:
      'Sorting costs O(n log n); the pass after it is O(n). Why it is safe: some best answer starts with the activity that ends first, since swapping it in for that answer’s first activity frees the room no later.',
    alg_huffman: 'Huffman coding',
    d_huffman:
      'Give each letter a code of 0s and 1s, short for frequent letters, so the text takes as few bits as possible. Every letter starts as a tree weighted by its count; the two lightest trees are joined again and again until one is left. A letter’s code is its path from the top. Type your own text.',
    use_huffman:
      'Compression where letters (or bytes) are far from equally common: it is inside ZIP, gzip, PNG and JPEG. No code is the start of another, so the bits decode without separators.',
    avoid_huffman:
      'Every letter is about as common as the others: equal-length codes do as well. When the counts change along the text, adaptive or arithmetic coding does better.',
    note_huffman:
      'n is the text length and k the number of different letters. A heap makes each pick O(log k); this page re-sorts the waiting trees before each pick, which is simpler to follow. Why the greedy choice is safe: in some best tree, the two rarest letters are siblings at the bottom.',
    m_trees: 'Trees left',
    m_bits: 'Bits',
    legend_hf_pick: 'Two lightest trees',
    legend_hf_made: 'New node',
    legend_uf_path: 'Path climbed by find',
    legend_uf_root: 'Root (number: set size)',
    m_chosen: 'Kept',
    m_free: 'Room free from',
    legend_as_free: 'Room free from',
    alg_queens: 'N-Queens',
    d_queens:
      'Place n queens on an n × n board so that none can attack another: no two in the same row, column or diagonal. Go row by row and put each queen in the first safe column. When a row has no safe column left, take back the queen above and move it further right.',
    use_queens: 'Puzzles and constraint problems where choices can be undone: sudoku, timetables, seating plans, mazes.',
    avoid_queens:
      'The search space is huge and you only need a good answer, not a perfect one: heuristics or local search get there faster.',
    note_queens:
      'n! bounds the layouts with one queen per row and column. Cutting a branch as soon as a queen is attacked keeps the real count far lower, but it still grows very fast with n.',
    m_tries: 'Squares tried',
    m_backs: 'Steps back',
    legend_q_try: 'Square being tried',
    legend_q_attack: 'Attacking queen',
    legend_q_queen: 'Queen',
    legend_q_solved: 'Solution',
    boardSize: 'Board size',

    g_string: 'String matching',
    alg_kmp: 'Knuth–Morris–Pratt (KMP)',
    d_kmp:
      'Find every place a pattern appears in a text. First build the prefix table: for each letter of the pattern, how long a start of the pattern also ends there. Then scan the text: after a mismatch, the table says how many letters still match, so the pattern slides forward and the text is never read backwards.',
    use_kmp: 'Searching a long text or a stream for a pattern that repeats parts of itself: logs, DNA, network packets.',
    avoid_kmp:
      'Short texts or patterns with no repeated parts: the plain search is just as fast and simpler. For many patterns at once, use Aho–Corasick.',
    note_kmp:
      'n is the length of the text and m of the pattern. The prefix table costs up to 2m comparisons and the scan up to 2n, so on short inputs KMP can compare more than the plain search.',
    m_matches: 'Matches',
    legend_kmp_compare: 'Being compared',
    legend_kmp_match: 'Letters that match',
    legend_kmp_miss: 'Mismatch',
    textLabel: 'Text',
    patternLabel: 'Pattern',
    kmpRowText: 'text',
    kmpRowPattern: 'pattern',
    kmpRowTable: 'table',

    alg_topo: 'Topological sort (Kahn)',
    alg_kruskal: 'Kruskal’s minimum spanning tree',
    alg_prim: 'Prim’s minimum spanning tree',
    alg_bellman: 'Bellman-Ford shortest paths',
    d_bellman:
      'The cheapest cost from A to every node, even when some edges cost less than nothing. Pass over every edge and lower the cost at its end whenever the edge gives a cheaper way; stop when a whole pass changes nothing. The number by each node is its cheapest known cost.',
    use_bellman:
      'Costs that can be negative: refunds, energy regained downhill, currency exchange. Also finding a loop of negative total, which makes the cheapest path undefined.',
    avoid_bellman: 'Every weight is zero or more: Dijkstra gives the same answer much faster.',
    note_bellman:
      'At most V − 1 passes are ever needed, because a cheapest path uses at most V − 1 edges; a pass that still lowers a cost after that proves a negative loop. The graphs here have no loop, so the passes stop early.',
    m_round: 'Pass',
    m_updates: 'Cost updates',
    d_topo:
      'Put the nodes of a graph with arrows in an order where every arrow points forward. Count the arrows coming into each node; output a node with none left, cross out its arrows, and repeat. The number by each node is how many arrows it still waits for.',
    d_kruskal:
      'Connect every node with the lightest possible total of edges. Take the edges from lightest to heaviest and keep each one unless it would close a loop. The letter by each node names its group: an edge inside one group would close a loop.',
    d_prim:
      'Connect every node with the lightest possible total of edges by growing one tree from A. At each step add the cheapest edge that leaves the tree. The number by each node is the cheapest known edge that would bring it in.',
    use_topo: 'Ordering tasks with dependencies: build steps, course prerequisites, spreadsheet formulas, package installs.',
    avoid_topo: 'The graph has a cycle: no order exists, and the sort stops before every node is out.',
    use_kruskal:
      'Cheapest network that connects every point: cables, pipes, roads; also clustering by cutting the heaviest edges.',
    avoid_kruskal: 'The graph is dense (almost every pair connected): sorting all its edges costs more than Prim with a heap.',
    use_prim: 'The same cheapest-network problems on dense graphs, or when the graph is given as neighbours of each node.',
    avoid_prim: 'The edges come already sorted or the graph is sparse: Kruskal is simpler and just as fast.',
    note_topo:
      'V is the number of nodes and E of edges. This page scans the edge list for each node it outputs, hence its V² term.',
    note_kruskal: 'Sorting the edges dominates. Union-find with path compression makes each loop check almost constant time.',
    note_prim:
      'O(E log V) needs a binary heap. This page picks the cheapest waiting node by scanning all of them and scans the edge list for each node, which is simpler to follow but slower.',
    m_output: 'Output',
    alg_flow: 'Maximum flow (Edmonds-Karp)',
    d_flow:
      'How much can travel from A to the far right node when each edge has a capacity? Find the shortest path that still has room, push as much as its tightest edge allows, and repeat. A path may also run backwards along an edge that already carries flow, which reroutes what was sent before. When no path has room, the flow is as large as it can be.',
    use_flow:
      'Capacities of pipes, roads and networks; matching people to jobs or students to projects; splitting an image into foreground and background; scheduling with limited resources.',
    avoid_flow:
      'Edges also have a cost per unit and the cheapest way to send a given amount matters: that is min-cost flow. Or the graph is huge and dense: push-relabel or Dinic’s algorithm are faster.',
    note_flow:
      'Taking the shortest path each time bounds the rounds by V·E, each found by one breadth-first search, hence O(V·E²). The edges left full at the end form a minimum cut: no cut is cheaper than the maximum flow, and this one costs exactly as much.',
    m_flow: 'Flow',
    m_paths: 'Paths used',
    alg_scc: 'Strongly connected components (Kosaraju)',
    d_scc:
      'Split a graph of arrows into groups where every node can reach every other and come back. Pass 1 walks depth-first and numbers nodes as they finish. Pass 2 takes them from the last finished and walks the arrows backwards: whatever it reaches that is not yet placed belongs to the same group.',
    use_scc:
      'Finding loops of mutual dependency (modules, spreadsheets), groups of web pages or accounts that all link to each other, and shrinking any graph to a graph of groups with no cycle, which can then be sorted topologically.',
    avoid_scc:
      'The graph has no direction: connected components (one breadth-first or depth-first search, or union-find) answer the same question more simply.',
    note_scc:
      'Two depth-first passes, each O(V + E). This page scans the whole edge list at each node, hence its V·E term. Tarjan’s algorithm finds the same groups in a single pass, at the cost of a low-link number per node.',
    m_components: 'Components',
    alg_cycle: 'Cycle detection (depth-first)',
    d_cycle:
      'Does following the arrows ever lead back where you started? Walk depth-first and keep the current path. An arrow to a new node goes deeper; an arrow to a node already finished (✓) cannot close a loop; an arrow back to a node still on the path (●) closes one, and that part of the path is the cycle.',
    use_cycle:
      'Checking that tasks with dependencies can be ordered at all: build systems, spreadsheet formulas, package managers and deadlock checks all reject a dependency loop.',
    avoid_cycle:
      'The graph has no direction: there every edge leads back to where it came from, so use union-find or a parent check instead of the three states.',
    note_cycle:
      'Each node is entered once and each arrow looked at once, hence O(V + E). This page scans the whole edge list at every node, hence its V·E term. The topological sort finds a cycle too, by failing to output every node, but it cannot say which loop.',
    m_finished: 'Finished',
    m_cycle: 'Cycle length',
    m_kept: 'Edges kept',
    m_total: 'Total weight',
    legend_n_active: 'Being looked at',
    legend_n_ready: 'Ready or candidate',
    legend_n_kept: 'Kept or done',
    legend_n_dropped: 'Left out',
    alg_avl: 'AVL tree',
    d_avl:
      'A binary search tree that keeps itself balanced. After each insert, the nodes on the way back up update their height; when one side of a node is two levels taller than the other, one or two rotations lift the middle value up. The keys here arrive in rising order, which would turn a plain search tree into a list.',
    use_avl: 'You need search, insert and delete in O(log n) even when keys arrive in order, and lookups outnumber changes.',
    avoid_avl:
      'Changes are very frequent: red-black trees rotate less. Or you never need the keys in order: a hash table is simpler and faster.',
    note_avl: 'The height stays below about 1.44 log₂ n, so every path from the root is short.',
    alg_recursion: 'Recursion and the call stack',
    d_recursion:
      'A function that calls itself on a smaller case, until a case small enough to answer directly. Each call waits on the call stack until the calls it made return. Plain recursive Fibonacci calls itself twice per call, so the same values are computed over and over; tick “Remember results” to compute each one once (memoisation).',
    use_recursion:
      'Problems made of smaller copies of themselves: trees and nested data, divide and conquer (merge sort, quicksort), backtracking, parsing; memoised, the first step towards dynamic programming.',
    avoid_recursion:
      'Very deep chains of calls (each waits on the stack, which can overflow), or a plain loop says it as clearly.',
    note_recursion:
      'The plain tree for fib(n) has 2·fib(n+1) − 1 calls, which grows like 1.618ⁿ. Memoised, there are 2n − 1 calls at most. The stack never holds more than n + 1 calls either way.',
    cx_plain: 'Plain calls',
    cx_memo: 'Memoised calls',
    recN: 'n',
    memoLabel: 'Remember results (memoisation)',
    m_calls: 'Calls',
    m_stack: 'On the stack',
    m_reused: 'Reused results',
    legend_rc_now: 'Current call',
    legend_rc_stack: 'Waiting on the stack (ringed)',
    legend_rc_done: 'Returned (value below)',
    alg_segment: 'Segment tree (range minimum)',
    d_segment:
      'The smallest value in any range, still quick after values change. Each bar holds the minimum of the positions it spans and is split into two halves below it. A query takes a bar whole when it lies inside the range, skips it when it lies outside, and opens its two halves otherwise.',
    use_segment:
      'Range questions on changing data: the lowest price in a window, the highest load over a time span, range sums or counts, and with lazy updates, adding to a whole range at once.',
    avoid_segment:
      'Only sums are needed: a Fenwick tree is shorter and lighter. Or the data never changes: a sparse table answers range minimum in O(1).',
    note_segment:
      'A query opens at most two bars per level that are partly inside, so it visits O(log n) bars. An update rewrites one leaf and its log₂ n ancestors. The tree has fewer than 2n bars.',
    m_visited: 'Bars visited',
    m_best: 'Best so far',
    legend_sg_in: 'Taken whole',
    legend_sg_split: 'Split into halves',
    legend_sg_out: 'Outside, skipped',
    alg_bloom: 'Bloom filter',
    d_bloom:
      'A set in a few bits that can be wrong in one direction only. Adding a value sets the k bits its k hash functions point to. Asking checks those bits: one still 0 proves the value was never added, but all of them at 1 only means maybe, because other values may have set them. Here m = 16 bits and k = 3 hashes of the form (a·x + b) mod 16.',
    use_bloom:
      'A quick “surely not” before a slow lookup: a database skipping disk reads for keys it does not hold, a browser checking a list of bad sites, a cache avoiding misses.',
    avoid_bloom:
      'A wrong yes costs too much, or values must be removed: plain bits cannot be cleared safely (a counting filter can).',
    note_bloom:
      'With n values in m bits and k hashes, the chance of a false positive is about (1 − e^(−kn/m))^k. With 5 values in 16 bits and 3 hashes that is about 19 %; real filters use about 10 bits per value for 1 %.',
    m_bits_on: 'Bits at 1',
    m_added: 'Values added',
    legend_bl_bit: 'Bit being set or checked',
    legend_bl_hash: 'The bits of the current value',
    alg_fenwick: 'Fenwick tree (prefix sums)',
    d_fenwick:
      'Sums of the first i values that stay quick to read while the values change. Cell i holds the sum of a block ending at i, as long as the lowest set bit of i. A prefix sum adds a few blocks, clearing that bit each time; an update adds to a few blocks, adding that bit each time. Each bar below the values is one cell and the block it covers.',
    use_fenwick:
      'Running totals that keep changing: scores and leaderboards, counting inversions, frequency tables, sums over a range of days in a live dashboard.',
    avoid_fenwick:
      'The values never change (a plain array of prefix sums answers in O(1)), or you need the minimum or maximum of a range: a segment tree handles those.',
    note_fenwick:
      'Both operations touch at most log₂ n + 1 cells, because each step clears or adds the lowest set bit. A range sum is two prefix sums: sum(1..r) − sum(1..l − 1).',
    m_touched: 'Cells touched',
    m_running: 'Running total',
    legend_fw_cell: 'Cell read or written',
    legend_fw_span: 'Positions it covers',
    alg_uf: 'Union-find (disjoint sets)',
    d_uf: 'Keep track of which items belong together as groups merge. Each group is a tree of parent links, named by its root. find(x) climbs to the root; union(a, b) hangs the smaller tree’s root under the larger one’s. Along the way, find points every node it passed straight at the root, so the trees stay almost flat.',
    use_uf:
      'Kruskal’s spanning tree (does this edge close a loop?), connected regions in images and maps, merging accounts that share an email, percolation, equivalence of variables in compilers.',
    avoid_uf: 'Groups must also split apart, or you need to list a group’s members quickly: the parent links only point upwards.',
    note_uf:
      'With both union by size and path compression, a run of m operations costs O(m·α(n)), where α, the inverse Ackermann function, stays under 5 for any n that fits in a computer. Union by size alone already keeps every tree under log₂ n levels.',
    m_sets: 'Sets',
    m_links: 'Links climbed',
    alg_trie: 'Trie (prefix tree)',
    d_trie:
      'Each node is one letter and each word is a path from the root. Words that start alike share their first nodes, and a ring marks the nodes where a word ends. Searching a word or a prefix follows one letter at a time, whatever the number of words stored.',
    use_trie: 'Autocomplete, spell checking, or any question of the form "which words start with…".',
    avoid_trie: 'You only ever look up whole words: a hash table uses less memory.',
    note_trie: 'm is the length of the word or prefix; the number of words stored does not matter.',
    legend_trie_word: 'A word ends here',
    codeTitle: 'The code',
    codeNote:
      'Plain TypeScript, the same algorithm as the animation. The lit line is the one doing the step shown above; the tests run this code and check it agrees with the animation.',
    codeExample: 'Example',
    copyCode: 'Copy',
    copied: 'Copied',
    copySelect: 'Selected: press Ctrl+C',
    codeLine: 'Code, line {n}',
  },
  fr: {
    g_dp: 'Programmation dynamique',
    alg_lcs: 'Plus longue sous-suite commune',
    alg_edit: 'Distance d’édition',
    alg_knapsack: 'Sac à dos 0/1',
    d_lcs:
      'Trouver la plus longue suite de lettres présente dans les deux mots dans le même ordre, pas forcément côte à côte. Chaque case répond à la question pour deux débuts plus courts : chaque réponse est construite à partir de plus petites, déjà dans le tableau.',
    d_edit:
      'Compter le moins de changements d’une lettre (insérer, supprimer ou remplacer) pour passer d’un mot à l’autre. Chaque case prend le moins cher de trois cas plus petits ; le retour en arrière donne ensuite la liste des modifications.',
    d_knapsack:
      'Choisir des objets dont le poids total w tient dans le sac et dont la valeur totale v est la plus grande possible. Chaque objet est pris en entier ou laissé. Chaque ligne ajoute un objet ; chaque colonne est une capacité.',
    use_lcs: 'Comparer deux versions d’un texte (outils de diff), aligner de l’ADN, repérer des passages copiés.',
    avoid_lcs: 'Les entrées sont longues : le tableau contient n × m nombres. Pour la longueur seule, garde deux lignes.',
    use_edit: 'Correcteurs orthographiques et « vouliez-vous dire », recherche approchée, mesurer l’écart entre deux textes.',
    avoid_edit:
      'Tu compares un mot à tout un dictionnaire : indexe d’abord les mots (arbre BK ou trie) pour ne pas tous les comparer.',
    use_knapsack:
      'Choix de budget avec des éléments entiers : quelles tâches tiennent dans un sprint, quels fichiers sur un disque.',
    avoid_knapsack: 'La capacité est énorme ou n’est pas un nombre entier : le tableau a une colonne par unité de capacité.',
    note_lcs:
      'n et m sont les longueurs des deux mots. Toutes les cases sont remplies : le meilleur et le pire cas coûtent pareil.',
    note_knapsack:
      'n est le nombre d’objets et W la capacité. Le coût grandit avec la valeur de W, pas avec son nombre de chiffres : on dit qu’il est pseudo-polynomial.',
    m_cells: 'Cases remplies',
    m_answer: 'Réponse',
    legend_dp_cell: 'Case en cours',
    legend_dp_read: 'Lue pour la calculer',
    legend_dp_path: 'Retour en arrière',
    legend_dp_pick: 'Dans la réponse',
    wordA: 'Premier mot',
    wordB: 'Second mot',

    g_backtrack: 'Retour sur trace',
    g_greedy: 'Algorithmes gloutons',
    g_basics: 'Fondamentaux',
    alg_fib: 'Nombres de Fibonacci',
    d_fib:
      'La programmation dynamique la plus douce : F(n) = F(n−1) + F(n−2). La récursion simple recalcule les mêmes valeurs encore et encore ; un tableau calcule chacune une fois, de gauche à droite, en lisant les deux cases d’avant.',
    use_fib:
      'Apprendre l’idée de tous les tableaux d’ici : nommer les petites réponses, trouver l’ordre où elles sont prêtes, les ranger une fois. La même forme compte les façons de monter un escalier ou de paver une bande.',
    avoid_fib:
      'Seule la dernière valeur compte : garde deux nombres au lieu d’un tableau, en O(1). Pour un n énorme, les puissances de matrice atteignent F(n) en O(log n) étapes.',
    alg_kadane: 'Sous-tableau de somme maximale (Kadane)',
    d_kadane:
      'La suite de valeurs voisines dont la somme est la plus grande, par exemple la meilleure série de jours dans une liste de gains et de pertes. Un seul passage suffit : la meilleure suite qui finit sur une valeur prolonge la meilleure suite qui finit juste avant si celle-ci fait plus que 0, et repart de la valeur sinon. La plus grande de ces cases est la réponse.',
    use_kadane:
      'La meilleure période dans une série de gains et de pertes : bénéfice sur des jours consécutifs, bande la plus claire d’une ligne d’image, pic le plus fort d’un signal.',
    avoid_kadane:
      'Les valeurs n’ont pas besoin d’être voisines : prends alors toutes celles au-dessus de 0. Ou il te faut la meilleure période d’une longueur fixe : prends une fenêtre glissante.',
    note_kadane:
      'La page garde toute la ligne pour que tu la voies ; l’algorithme lui-même n’a besoin que de deux nombres, la meilleure suite qui finit ici et la meilleure vue jusque-là, donc O(1) de mémoire en plus.',
    alg_lis: 'Plus longue sous-suite croissante',
    d_lis:
      'Garder le plus de valeurs possible, dans leur ordre, de sorte que chacune soit plus grande que la précédente. La case i contient la plus longue telle suite qui finit par la valeur i : elle prolonge la plus longue suite qui finit sur une valeur plus petite placée avant. La case la plus longue, remontée, donne les valeurs.',
    use_lis:
      'Plus longue tendance d’une série (prix, scores), le moins de déplacements pour trier en retirant des éléments, empiler des boîtes ou emboîter des enveloppes, et une étape des outils de diff (patience diff).',
    avoid_lis:
      'Longues entrées : la méthode en O(n log n) garde, pour chaque longueur, la plus petite valeur qui peut finir une suite de cette longueur.',
    note_lis:
      'Chaque case lit toutes les cases précédentes, soit n(n − 1)/2 lectures. Garder la plus petite fin pour chaque longueur et la chercher par dichotomie donne O(n log n).',
    alg_coins: 'Rendu de monnaie (le moins de pièces)',
    d_coins:
      'Faire un montant avec le moins de pièces possible. La case a contient le moins de pièces pour le montant a : on essaie chaque pièce comme dernière et on ajoute un au meilleur pour le reste. Puis on suit les pièces choisies depuis le montant complet.',
    use_coins:
      'Rendre la monnaie dans n’importe quel système de pièces ; plus largement, le moins d’étapes vers une cible quand chaque étape a une taille fixe : découpe, unités de ressources, coups d’un jeu.',
    avoid_coins:
      'Les pièces sont comme l’euro (1, 2, 5, 10…) : la plus grosse pièce d’abord est déjà optimale et n’a pas besoin de tableau.',
    note_coins:
      'n est le montant et k le nombre de valeurs de pièces. Avec 1, 3, 4, la plus grosse d’abord fait 6 = 4 + 1 + 1, alors que le tableau trouve 3 + 3 : un choix glouton n’est sûr que s’il est prouvé, comme pour la sélection d’activités.',
    note_fib: 'La récursion simple fait 2·F(n+1) − 1 appels, qui croissent comme 1,618ⁿ ; le tableau fait n − 1 additions.',
    alg_floyd: 'Floyd-Warshall (toutes les paires)',
    d_floyd:
      'Le coût le plus bas entre chaque paire de nœuds, d’un coup. Le tableau part des arêtes directes ; puis, pour chaque nœud k à son tour, chaque paire peut passer par k si c’est moins cher. Après le dernier k, chaque chemin a pu faire toutes les étapes possibles. Les poids négatifs passent tant qu’aucune boucle n’est négative.',
    use_floyd:
      'Petits graphes denses où chaque paire compte : tables de distances entre villes, accessibilité, tables de routage.',
    avoid_floyd:
      'Grands graphes, ou un seul départ : V³ grandit vite. Lance Dijkstra (sans poids négatifs) ou Bellman-Ford depuis le départ voulu.',
    note_floyd:
      'Trois boucles imbriquées sur les nœuds, k à l’extérieur : l’ordre compte, car un chemin par k peut lui-même utiliser n’importe quel nœud avant k. Le graphe est du même genre que celui de Bellman-Ford : orienté, certains poids négatifs, sans boucle.',
    d_intro:
      'Ce que fait std::sort en C++. Le tri rapide est rapide en moyenne, mais quadratique quand ses pivots tombent sans cesse à un bout, comme sur une entrée triée avec la dernière valeur pour pivot. IntroSort donne au tri rapide un budget de 2·⌊log2 n⌋ découpes ; une plage pas encore triée quand le budget est épuisé est finie par le tri par tas, en n log n quel que soit l’ordre. Les plages de quatre valeurs ou moins passent au tri par insertion. Essaie les valeurs « triées » pour voir le tri par tas prendre le relais.',
    use_intro: 'Un tri général rapide, sur place, avec un pire cas garanti : le tri par défaut de C++ et de Array.Sort en .NET.',
    avoid_intro: 'Les valeurs égales doivent garder leur ordre : il n’est pas stable. Prends le tri fusion ou Timsort.',
    note_intro:
      'Les vraies versions prennent pour pivot la médiane de trois valeurs et trient par insertion les plages d’environ 16 ; ici le pivot est la dernière valeur, comme dans le sujet du tri rapide, pour que l’entrée triée montre le passage au tri par tas.',
    d_tim:
      'Ce que Python et Java utilisent pour trier des objets. Le tri par insertion est rapide sur peu de valeurs, le tri fusion sur beaucoup : Timsort fait les deux. Il trie par insertion de courtes séries de 4 valeurs, puis fusionne les séries voisines, 4 + 4 en 8, 8 + 8 en 16, jusqu’à n’en garder qu’une. Regarde la première phase échanger dans de petits blocs, puis la seconde réécrire les valeurs dans l’ordre.',
    use_tim:
      'Le tri courant, quand les valeurs égales doivent garder leur ordre et que les vraies données arrivent souvent en partie triées : c’est le tri par défaut de Python, de Java (pour les objets) et de V8.',
    avoid_tim:
      'La mémoire est limitée : les fusions demandent un tampon jusqu’à la moitié du tableau. Le tri par tas trie sur place.',
    note_tim:
      'Simplifié ici : les séries ont une taille fixe de 4 et sont fusionnées par paires fixes. Le vrai Timsort prend des séries de 32 à 64, cherche d’abord les séries déjà en ordre (un tableau trié ne coûte alors que n − 1 comparaisons, O(n), là où cette version fusionne quand même), garde une pile de séries avec des règles d’équilibre, et « galope » quand un côté gagne la fusion trop souvent.',
    d_shell:
      'Le tri par insertion, mais d’abord sur des valeurs éloignées. Avec un écart de n/2, puis n/4, jusqu’à 1, chaque passe trie les valeurs séparées de cet écart, si bien qu’une petite valeur fait un grand saut en un seul échange. La dernière passe, d’écart 1, est un tri par insertion simple sur un tableau presque trié, donc rapide.',
    use_shell:
      'Trier sur place avec peu de code et sans récursion, sur des tableaux petits ou moyens : code embarqué, bibliothèques simples.',
    avoid_shell: 'Il te faut un O(n log n) garanti, ou un tri stable : prends le tri fusion ou le tri par tas.',
    note_shell:
      'Le coût dépend des écarts. Diviser par deux depuis n/2, comme ici, est le choix d’origine de Shell et peut atteindre O(n²) ; de meilleures suites d’écarts (celle de Ciura, ou 1, 4, 13, 40…) ramènent la moyenne vers n^1,25.',
    alg_growth: 'Comment le travail grandit (grand O)',
    d_growth:
      'Avant tout algorithme : ce qui rend un code lent quand les données grandissent. Trois boucles sont lancées pour n = 2 à 64, et le graphique compte combien de fois chaque corps tourne. Doubler n double une boucle, quadruple une boucle dans une boucle, et ajoute une seule étape à une boucle qui divise n par deux. Le grand O nomme cette croissance et ignore les détails constants.',
    use_growth:
      'Choisir entre deux façons de faire sur des données qui vont grandir : celle qui croît le moins gagne dès que n est grand, quelle que soit la machine.',
    avoid_growth:
      'n reste minuscule (quelques éléments) : les coûts constants dominent, et le code le plus simple est souvent le meilleur choix.',
    note_growth:
      'Les comptes sont réels : la page exécute chaque boucle et compte son corps. O(n²) veut dire que le travail croît comme n × n, pas qu’il vaut exactement n² ; O(log n) est le nombre de fois qu’on peut diviser n par deux.',
    cx_loop1: 'Une boucle',
    cx_loop2: 'Boucle dans une boucle',
    cx_loophalf: 'Boucle qui divise',
    legend_cx_lin: 'Une boucle : n',
    legend_cx_quad: 'Boucle dans une boucle : n²',
    legend_cx_log: 'Boucle qui divise : log n',
    alg_activity: 'Sélection d’activités',
    d_activity:
      'Faire tenir le plus d’activités possible dans une salle, sans que deux se chevauchent. On les range par heure de fin, puis on parcourt la liste et on garde chacune qui commence une fois la dernière gardée terminée. Le trait vertical marque l’heure où la salle se libère.',
    use_activity:
      'Réserver une seule ressource pour le plus de demandes possible : une salle, une machine, une piste, un processeur qui exécute des tâches entières.',
    avoid_activity:
      'Les activités n’ont pas la même valeur, ou il y a plusieurs salles : la règle « la première qui finit » ne donne plus la meilleure réponse (les intervalles pondérés demandent la programmation dynamique).',
    note_activity:
      'Le tri coûte O(n log n), le passage qui suit O(n). Pourquoi c’est sûr : une meilleure réponse commence par l’activité qui finit en premier, car la mettre à la place de la première activité de cette réponse libère la salle au plus tard au même moment.',
    alg_huffman: 'Codage de Huffman',
    d_huffman:
      'Donner à chaque lettre un code de 0 et de 1, court pour les lettres fréquentes, pour que le texte prenne le moins de bits possible. Chaque lettre commence comme un arbre qui pèse son nombre d’apparitions ; on réunit encore et encore les deux arbres les plus légers jusqu’à n’en garder qu’un. Le code d’une lettre est son chemin depuis le haut. Tape ton propre texte.',
    use_huffman:
      'La compression quand les lettres (ou les octets) sont loin d’être aussi fréquentes : on la trouve dans ZIP, gzip, PNG et JPEG. Aucun code n’est le début d’un autre, donc les bits se décodent sans séparateur.',
    avoid_huffman:
      'Toutes les lettres sont à peu près aussi fréquentes : des codes de même longueur font aussi bien. Quand les fréquences changent le long du texte, le codage adaptatif ou arithmétique fait mieux.',
    note_huffman:
      'n est la longueur du texte et k le nombre de lettres différentes. Un tas rend chaque choix O(log k) ; cette page retrie les arbres en attente avant chaque choix, ce qui est plus simple à suivre. Pourquoi le choix glouton est sûr : dans un meilleur arbre, les deux lettres les plus rares sont sœurs tout en bas.',
    m_trees: 'Arbres restants',
    m_bits: 'Bits',
    legend_hf_pick: 'Les deux arbres les plus légers',
    legend_hf_made: 'Nouveau nœud',
    legend_uf_path: 'Chemin monté par find',
    legend_uf_root: 'Racine (nombre : taille de l’ensemble)',
    m_chosen: 'Gardées',
    m_free: 'Salle libre à',
    legend_as_free: 'Salle libre à partir de',
    alg_queens: 'N reines',
    d_queens:
      'Placer n reines sur un échiquier n × n sans qu’aucune ne puisse en attaquer une autre : jamais deux sur la même ligne, colonne ou diagonale. On avance ligne par ligne et on pose chaque reine dans la première colonne sûre. Quand une ligne n’a plus de colonne sûre, on reprend la reine du dessus et on la décale à droite.',
    use_queens:
      'Casse-têtes et problèmes de contraintes où l’on peut revenir sur un choix : sudoku, emplois du temps, plans de table, labyrinthes.',
    avoid_queens:
      'L’espace de recherche est immense et une bonne réponse suffit : des heuristiques ou une recherche locale y arrivent plus vite.',
    note_queens:
      'n! borne le nombre de dispositions avec une reine par ligne et par colonne. Couper une branche dès qu’une reine est attaquée réduit beaucoup le nombre réel, mais il grandit encore très vite avec n.',
    m_tries: 'Cases essayées',
    m_backs: 'Retours en arrière',
    legend_q_try: 'Case essayée',
    legend_q_attack: 'Reine qui attaque',
    legend_q_queen: 'Reine',
    legend_q_solved: 'Solution',
    boardSize: 'Taille de l’échiquier',

    g_string: 'Recherche de motif',
    alg_kmp: 'Knuth–Morris–Pratt (KMP)',
    d_kmp:
      'Trouver toutes les positions d’un motif dans un texte. D’abord la table des préfixes : pour chaque lettre du motif, la longueur du plus long début du motif qui finit aussi là. Puis on parcourt le texte : après un échec, la table dit combien de lettres correspondent encore, le motif glisse en avant et le texte n’est jamais relu en arrière.',
    use_kmp:
      'Chercher dans un long texte ou un flux un motif qui répète des morceaux de lui-même : journaux, ADN, paquets réseau.',
    avoid_kmp:
      'Textes courts ou motifs sans répétition : la recherche simple est aussi rapide et plus simple. Pour beaucoup de motifs à la fois, utilise Aho–Corasick.',
    note_kmp:
      'n est la longueur du texte et m celle du motif. La table des préfixes coûte jusqu’à 2m comparaisons et le parcours jusqu’à 2n : sur de petites entrées, KMP peut comparer plus que la recherche simple.',
    m_matches: 'Occurrences',
    legend_kmp_compare: 'Comparées',
    legend_kmp_match: 'Lettres qui correspondent',
    legend_kmp_miss: 'Échec',
    textLabel: 'Texte',
    patternLabel: 'Motif',
    kmpRowText: 'texte',
    kmpRowPattern: 'motif',
    kmpRowTable: 'table',

    alg_topo: 'Tri topologique (Kahn)',
    alg_kruskal: 'Arbre couvrant minimal de Kruskal',
    alg_prim: 'Arbre couvrant minimal de Prim',
    alg_bellman: 'Plus courts chemins de Bellman-Ford',
    d_bellman:
      'Le coût le plus bas de A vers chaque nœud, même quand certaines arêtes coûtent moins que rien. On parcourt toutes les arêtes et on baisse le coût de leur extrémité dès qu’une arête offre un chemin moins cher ; on s’arrête quand une passe entière ne change rien. Le nombre près de chaque nœud est son coût connu le plus bas.',
    use_bellman:
      'Des coûts qui peuvent être négatifs : remboursements, énergie récupérée en descente, change de devises. Aussi pour repérer une boucle de total négatif, qui rend le plus court chemin indéfini.',
    avoid_bellman: 'Tous les poids sont positifs ou nuls : Dijkstra donne la même réponse bien plus vite.',
    note_bellman:
      'Il ne faut jamais plus de V − 1 passes, car un plus court chemin utilise au plus V − 1 arêtes ; une passe qui baisse encore un coût après cela prouve une boucle négative. Les graphes d’ici n’ont pas de boucle, donc les passes s’arrêtent tôt.',
    m_round: 'Passe',
    m_updates: 'Coûts baissés',
    d_topo:
      'Ranger les nœuds d’un graphe fléché pour que chaque flèche pointe vers l’avant. On compte les flèches qui arrivent sur chaque nœud ; on sort un nœud qui n’en a plus, on barre ses flèches, et on recommence. Le nombre près de chaque nœud est le nombre de flèches qu’il attend encore.',
    d_kruskal:
      'Relier tous les nœuds avec le plus petit total d’arêtes. On prend les arêtes de la plus légère à la plus lourde et on garde chacune sauf si elle ferme une boucle. La lettre près de chaque nœud nomme son groupe : une arête à l’intérieur d’un groupe fermerait une boucle.',
    d_prim:
      'Relier tous les nœuds avec le plus petit total d’arêtes en faisant pousser un seul arbre depuis A. À chaque étape, on ajoute l’arête la moins chère qui sort de l’arbre. Le nombre près de chaque nœud est l’arête connue la moins chère qui le ferait entrer.',
    use_topo:
      'Ordonner des tâches qui dépendent les unes des autres : étapes de compilation, prérequis de cours, formules de tableur.',
    avoid_topo: 'Le graphe a un cycle : aucun ordre n’existe, et le tri s’arrête avant d’avoir sorti tous les nœuds.',
    use_kruskal:
      'Le réseau le moins cher qui relie tous les points : câbles, tuyaux, routes ; aussi le regroupement en coupant les arêtes les plus lourdes.',
    avoid_kruskal:
      'Le graphe est dense (presque toutes les paires sont reliées) : trier toutes ses arêtes coûte plus que Prim avec un tas.',
    use_prim:
      'Les mêmes problèmes de réseau le moins cher sur des graphes denses, ou quand le graphe est donné par les voisins de chaque nœud.',
    avoid_prim: 'Les arêtes arrivent déjà triées ou le graphe est creux : Kruskal est plus simple et aussi rapide.',
    note_topo:
      'V est le nombre de nœuds et E le nombre d’arêtes. Cette page parcourt la liste des arêtes pour chaque nœud sorti, d’où son terme en V².',
    note_kruskal:
      'Le tri des arêtes domine. L’union-find avec compression des chemins rend chaque test de boucle presque constant.',
    note_prim:
      'O(E log V) demande un tas binaire. Cette page cherche le nœud en attente le moins cher en les parcourant tous et parcourt la liste des arêtes pour chaque nœud : plus simple à suivre, mais plus lent.',
    m_output: 'Sortis',
    alg_flow: 'Flot maximum (Edmonds-Karp)',
    d_flow:
      'Combien peut circuler de A jusqu’au nœud le plus à droite quand chaque arête a une capacité ? On cherche le chemin le plus court qui a encore de la marge, on y pousse autant que permet son arête la plus serrée, et on recommence. Un chemin peut aussi remonter une arête qui porte déjà du flot, ce qui réoriente ce qui avait été envoyé. Quand plus aucun chemin n’a de marge, le flot est maximal.',
    use_flow:
      'Capacités de tuyaux, de routes et de réseaux ; affecter des personnes à des postes ou des élèves à des projets ; séparer le premier plan et le fond d’une image ; planifier avec des ressources limitées.',
    avoid_flow:
      'Les arêtes ont aussi un coût par unité et il faut la façon la moins chère d’envoyer une quantité : c’est le flot de coût minimum. Ou le graphe est énorme et dense : push-relabel ou Dinic sont plus rapides.',
    note_flow:
      'Prendre le chemin le plus court à chaque fois borne le nombre de tours par V·E, chacun trouvé par un parcours en largeur, d’où O(V·E²). Les arêtes pleines à la fin forment une coupe minimum : aucune coupe ne coûte moins que le flot maximum, et celle-ci coûte exactement autant.',
    m_flow: 'Flot',
    m_paths: 'Chemins utilisés',
    alg_scc: 'Composantes fortement connexes (Kosaraju)',
    d_scc:
      'Découper un graphe fléché en groupes où chaque nœud peut atteindre tous les autres et revenir. La passe 1 parcourt en profondeur et numérote les nœuds quand ils sont terminés. La passe 2 les reprend du dernier terminé et suit les flèches à l’envers : tout ce qu’elle atteint et qui n’est pas encore placé est dans le même groupe.',
    use_scc:
      'Trouver des boucles de dépendances mutuelles (modules, tableurs), des groupes de pages ou de comptes qui se citent tous, et réduire un graphe à un graphe de groupes sans cycle, qu’on peut ensuite trier topologiquement.',
    avoid_scc:
      'Le graphe n’a pas de sens : les composantes connexes (un seul parcours, ou union-find) répondent plus simplement.',
    note_scc:
      'Deux parcours en profondeur, chacun en O(V + E). Cette page parcourt toute la liste des arêtes à chaque nœud, d’où son terme V·E. L’algorithme de Tarjan trouve les mêmes groupes en une seule passe, au prix d’un numéro « low-link » par nœud.',
    m_components: 'Composantes',
    alg_cycle: 'Détection de cycle (en profondeur)',
    d_cycle:
      'En suivant les flèches, peut-on revenir à son point de départ ? On avance en profondeur en gardant le chemin en cours. Une flèche vers un nœud nouveau fait descendre ; une flèche vers un nœud déjà terminé (✓) ne peut pas fermer de boucle ; une flèche vers un nœud encore sur le chemin (●) en ferme une, et ce morceau de chemin est le cycle.',
    use_cycle:
      'Vérifier que des tâches avec des dépendances peuvent être ordonnées : outils de build, formules de tableur, gestionnaires de paquets et détection d’interblocage refusent tous une boucle de dépendances.',
    avoid_cycle:
      'Le graphe n’a pas de sens : chaque arête y ramène d’où l’on vient, il faut alors union-find ou une vérification du parent plutôt que les trois états.',
    note_cycle:
      'Chaque nœud est visité une fois et chaque flèche regardée une fois, d’où O(V + E). Cette page parcourt toute la liste des arêtes à chaque nœud, d’où son terme V·E. Le tri topologique détecte aussi un cycle, en ne sortant pas tous les nœuds, mais sans dire quelle boucle.',
    m_finished: 'Terminés',
    m_cycle: 'Longueur du cycle',
    m_kept: 'Arêtes gardées',
    m_total: 'Poids total',
    legend_n_active: 'Regardé',
    legend_n_ready: 'Prêt ou candidat',
    legend_n_kept: 'Gardé ou terminé',
    legend_n_dropped: 'Écarté',
    alg_avl: 'Arbre AVL',
    d_avl:
      'Un arbre binaire de recherche qui reste équilibré. Après chaque insertion, les nœuds du chemin de retour mettent à jour leur hauteur ; quand un côté dépasse l’autre de deux niveaux, une ou deux rotations font remonter la valeur du milieu. Ici les clés arrivent dans l’ordre croissant, ce qui ferait d’un arbre de recherche simple une liste.',
    use_avl:
      'Il te faut recherche, insertion et suppression en O(log n) même quand les clés arrivent triées, avec plus de lectures que de modifications.',
    avoid_avl:
      'Les modifications sont très fréquentes : un arbre rouge-noir fait moins de rotations. Ou l’ordre des clés ne sert jamais : une table de hachage est plus simple et plus rapide.',
    note_avl: 'La hauteur reste sous environ 1,44 log₂ n : tout chemin depuis la racine est court.',
    alg_recursion: 'Récursion et pile d’appels',
    d_recursion:
      'Une fonction qui s’appelle sur un cas plus petit, jusqu’à un cas assez petit pour répondre directement. Chaque appel attend sur la pile d’appels que ses propres appels répondent. Fibonacci récursif s’appelle deux fois par appel : les mêmes valeurs sont recalculées encore et encore ; coche « Retenir les résultats » pour calculer chacune une seule fois (mémoïsation).',
    use_recursion:
      'Les problèmes faits de copies plus petites d’eux-mêmes : arbres et données imbriquées, diviser pour régner (tri fusion, tri rapide), retour arrière, analyse syntaxique ; avec mémoïsation, le premier pas vers la programmation dynamique.',
    avoid_recursion:
      'Des chaînes d’appels très profondes (chacun attend sur la pile, qui peut déborder), ou quand une simple boucle le dit aussi clairement.',
    note_recursion:
      'L’arbre simple de fib(n) a 2·fib(n+1) − 1 appels, qui croissent comme 1,618ⁿ. Avec mémoïsation, il y a au plus 2n − 1 appels. La pile ne contient jamais plus de n + 1 appels dans les deux cas.',
    cx_plain: 'Appels simples',
    cx_memo: 'Appels mémoïsés',
    recN: 'n',
    memoLabel: 'Retenir les résultats (mémoïsation)',
    m_calls: 'Appels',
    m_stack: 'Sur la pile',
    m_reused: 'Résultats réutilisés',
    legend_rc_now: 'Appel en cours',
    legend_rc_stack: 'En attente sur la pile (cerclé)',
    legend_rc_done: 'A répondu (valeur dessous)',
    alg_segment: 'Arbre de segments (minimum sur une plage)',
    d_segment:
      'La plus petite valeur de n’importe quelle plage, toujours rapide après des changements. Chaque barre contient le minimum des positions qu’elle couvre et se coupe en deux moitiés en dessous. Une requête prend une barre entière quand elle est dans la plage, l’ignore quand elle est dehors, et ouvre ses deux moitiés sinon.',
    use_segment:
      'Questions sur des plages de données qui changent : le prix le plus bas d’une fenêtre, la charge la plus haute sur une période, sommes ou comptes sur une plage, et avec des mises à jour paresseuses, ajouter à toute une plage d’un coup.',
    avoid_segment:
      'Seules des sommes sont utiles : un arbre de Fenwick est plus court et plus léger. Ou les données ne changent jamais : une table creuse répond au minimum d’une plage en O(1).',
    note_segment:
      'Une requête ouvre au plus deux barres par niveau en partie dedans, elle visite donc O(log n) barres. Une mise à jour réécrit une feuille et ses log₂ n ancêtres. L’arbre a moins de 2n barres.',
    m_visited: 'Barres visitées',
    m_best: 'Meilleur pour l’instant',
    legend_sg_in: 'Prise entière',
    legend_sg_split: 'Coupée en deux',
    legend_sg_out: 'Dehors, ignorée',
    alg_bloom: 'Filtre de Bloom',
    d_bloom:
      'Un ensemble en quelques bits, qui ne peut se tromper que dans un sens. Ajouter une valeur met à 1 les k bits que désignent ses k fonctions de hachage. Demander vérifie ces bits : un seul encore à 0 prouve que la valeur n’a jamais été ajoutée, mais tous à 1 veut seulement dire peut-être, car d’autres valeurs ont pu les mettre. Ici m = 16 bits et k = 3 hachages de la forme (a·x + b) mod 16.',
    use_bloom:
      'Un « sûrement pas » rapide avant une recherche lente : une base de données qui évite de lire le disque pour une clé absente, un navigateur qui vérifie une liste de sites dangereux, un cache qui évite les échecs.',
    avoid_bloom:
      'Un faux oui coûte trop cher, ou il faut retirer des valeurs : de simples bits ne peuvent pas être remis à 0 sans risque (un filtre à compteurs le peut).',
    note_bloom:
      'Avec n valeurs dans m bits et k hachages, la probabilité d’un faux positif vaut environ (1 − e^(−kn/m))^k. Avec 5 valeurs dans 16 bits et 3 hachages, environ 19 % ; les vrais filtres prennent environ 10 bits par valeur pour 1 %.',
    m_bits_on: 'Bits à 1',
    m_added: 'Valeurs ajoutées',
    legend_bl_bit: 'Bit mis à 1 ou vérifié',
    legend_bl_hash: 'Les bits de la valeur en cours',
    alg_fenwick: 'Arbre de Fenwick (sommes de préfixes)',
    d_fenwick:
      'Des sommes des i premières valeurs qui restent rapides à lire pendant que les valeurs changent. La case i contient la somme d’un bloc qui finit en i, aussi long que le bit le plus bas de i. Une somme de préfixe additionne quelques blocs en effaçant ce bit à chaque fois ; une mise à jour ajoute à quelques blocs en ajoutant ce bit. Chaque barre sous les valeurs est une case et le bloc qu’elle couvre.',
    use_fenwick:
      'Des totaux qui changent sans cesse : scores et classements, compter des inversions, tables de fréquences, sommes sur une plage de jours dans un tableau de bord en direct.',
    avoid_fenwick:
      'Les valeurs ne changent jamais (un simple tableau de sommes de préfixes répond en O(1)), ou il faut le minimum ou le maximum d’une plage : un arbre de segments s’en charge.',
    note_fenwick:
      'Les deux opérations touchent au plus log₂ n + 1 cases, car chaque pas efface ou ajoute le bit le plus bas. Une somme sur une plage, ce sont deux sommes de préfixes : somme(1..r) − somme(1..l − 1).',
    m_touched: 'Cases touchées',
    m_running: 'Total courant',
    legend_fw_cell: 'Case lue ou écrite',
    legend_fw_span: 'Positions qu’elle couvre',
    alg_uf: 'Union-find (ensembles disjoints)',
    d_uf: 'Savoir quels éléments vont ensemble pendant que des groupes fusionnent. Chaque groupe est un arbre de liens vers le parent, nommé par sa racine. find(x) monte jusqu’à la racine ; union(a, b) accroche la racine du plus petit arbre sous celle du plus grand. Au passage, find fait pointer chaque nœud traversé droit sur la racine, et les arbres restent presque plats.',
    use_uf:
      'Arbre couvrant de Kruskal (cette arête ferme-t-elle une boucle ?), zones connexes d’une image ou d’une carte, fusion de comptes qui partagent un e-mail, percolation, équivalence de variables dans un compilateur.',
    avoid_uf:
      'Les groupes doivent aussi se séparer, ou il faut lister vite les membres d’un groupe : les liens ne pointent que vers le haut.',
    note_uf:
      'Avec l’union par taille et la compression de chemin, m opérations coûtent O(m·α(n)), où α, l’inverse de la fonction d’Ackermann, reste sous 5 pour tout n qui tient dans un ordinateur. L’union par taille seule garde déjà chaque arbre sous log₂ n niveaux.',
    m_sets: 'Ensembles',
    m_links: 'Liens montés',
    alg_trie: 'Trie (arbre préfixe)',
    d_trie:
      'Chaque nœud est une lettre et chaque mot un chemin depuis la racine. Les mots qui commencent pareil partagent leurs premiers nœuds, et un anneau marque les nœuds où un mot finit. Chercher un mot ou un préfixe suit une lettre à la fois, quel que soit le nombre de mots rangés.',
    use_trie: 'Autocomplétion, correction orthographique, ou toute question du type « quels mots commencent par… ».',
    avoid_trie: 'Tu ne cherches jamais que des mots entiers : une table de hachage prend moins de mémoire.',
    note_trie: 'm est la longueur du mot ou du préfixe ; le nombre de mots rangés ne compte pas.',
    legend_trie_word: 'Un mot finit ici',
    codeTitle: 'Le code',
    codeNote:
      "Du TypeScript simple, le même algorithme que l'animation. La ligne éclairée est celle qui fait l'étape affichée au-dessus ; les tests exécutent ce code et vérifient qu'il suit l'animation.",
    codeExample: 'Exemple',
    copyCode: 'Copier',
    copied: 'Copié',
    copySelect: 'Sélectionné : appuyez sur Ctrl+C',
    codeLine: 'Code, ligne {n}',
  },
};
