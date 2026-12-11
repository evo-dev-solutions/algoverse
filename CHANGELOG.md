# Changelog

All notable changes are listed here. The project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Learning experience

- Compare card on every sort (`src/compare.ts`): all ten sorts run on the values on screen and are ranked by the steps they took, with comparisons and swaps or writes and a bar per sort; the current one is marked. A rival chosen in the card races below, playing one recorded step each time the main view does, so the faster sort visibly finishes first. Tests check the ranking against each trace and that insertion sort beats quicksort on sorted input and loses on shuffled input.
- Accessibility audit (`tests/e2e/a11y.test.ts`): axe-core runs on twelve topics covering every view, the welcome dialog, an open quiz with its hint, a coding challenge with its solution and a learning path, in light and dark; any serious or critical violation fails the build. It found and this release fixes: the language button's name did not contain its visible text, and white text on the dark theme's accent was below 4.5:1 (buttons now use an `--on-accent` colour). The automatic dark theme also lacked the bar colour and used another accent than the chosen dark theme; both now share one palette.
- Coding challenges (`src/challenges.ts`, `src/sandbox-doc.ts`) on twelve topics: bubble and insertion sort, merging sorted arrays, binary search, balanced brackets with a stack, fewest moves (BFS) and cheapest path (Dijkstra) on a grid, LCS length, edit distance, the 0/1 knapsack, activity selection and counting pattern matches. Expected answers come from independent code (brute force, memoised recursion, relaxing a grid until stable). The learner writes plain JavaScript, runs it on generated cases and sees each call with what was expected and what came back; a reference solution can be shown, and the code is kept per topic. The code runs in a worker inside an iframe sandboxed to an opaque origin, whose policy blocks the network; a run that takes over 2 seconds is stopped. Unit tests run every reference solution on 25 seeds, check that each starter fails, and that errors are never counted as passes; an end-to-end test checks the sandbox has no storage, page or network and stops endless loops.
- Quiz hints: a Hint button before answering names the values that decide the step.
- Learning paths (`src/catalog.ts`): beginner, intermediate and advanced paths that together cover every topic once. Picking one in the sidebar lists its topics as numbered steps, counts progress over that path, and makes "Next" follow it; the choice is remembered. Each lesson names what to study first, as buttons ticked once explored. Tests check that the paths cover the curriculum and that every prerequisite comes earlier.
- New three-column interface: a topic sidebar grouped by category with level dots, search and a progress bar; the stage with a colour legend, a transport bar and a timeline slider; a lesson panel with how it works, when to use it, when to avoid it, a cost table and a "next topic" button.
- Keyboard shortcuts: Space plays or pauses, the arrows step, Home and End jump, `/` searches, Esc closes the drawer.
- Topics played to their last step are ticked off and remembered in the browser; the theme button cycles automatic, light and dark and is remembered.
- On phones the topics open in a drawer with a dimmed backdrop; the closed drawer is out of the keyboard order.
- The curriculum lives in one catalog (`src/catalog.ts`): 25 topics with category, level and honest costs (graph searches show both the textbook cost and this page's cost).
- Step captions of the data structures are translated (`src/trace-text.ts`): the French interface no longer shows English captions.
- "Predict the next step" quiz on every sort and search (`src/quiz.ts`): it pauses on a real comparison from the trace, offers the actions that can follow one in this algorithm, plays the real next step once answered and keeps a score per topic. Digits answer from the keyboard. Kruskal, Bellman-Ford, the binary search tree, the AVL tree, activity selection and the three tables ask about their next decision instead (keep or skip this edge, does this edge lower a cost, where does a compared key go, which rotation follows this balance check, keep or skip this activity, which rule fills this cell), with the edge or node named in the question; the answer is the caption of the step that really follows. Other structures, graph searches and Huffman have no quiz yet.
- "The code" card under the stage for all 33 topics (`src/listings.ts`, `src/code-panel.ts`): a commented TypeScript version of the algorithm with syntax colours, the line doing the current step lit (and repeated under the caption, so it stays in view beside the animation), a worked example with its expected output, and a copy button. The listings are real code: the unit tests compile and run each one on random inputs and check it returns what the animation shows, with the same comparisons, swaps, writes and letter reads, and that every step has a line to light. Data structures are classes: their example is a series of calls on one object, each with its result, and the tests run random operations on each class and on the traced structure and compare every answer and the internal state after each one.

### Algorithms and structures

- Deque (intermediate path, after the circular queue): a ring of slots open at both ends, drawn like the queue with FRONT and BACK; the demo makes FRONT wrap backwards, fills the ring and rejects a push. Random operations on the listing's class and the traced one must return the same values and leave the same slots.
- Longest increasing subsequence (intermediate path): one cell per value, each extending the longest run that ends on a smaller earlier value; the traceback lights the values kept. Tested against every subset on 120 random sequences.
- A\* search on the grid (advanced path): Dijkstra ordered by cost so far plus the steps left ignoring walls, an estimate that never overestimates since every cell costs at least 1. The measures show Dijkstra's visit count on the same grid. Tests check the same cost as Dijkstra on 80 grids, never more visits, and fewer on most.
- Coin change, fewest coins (intermediate path): a one-row table where each amount tries every coin as the last one; ∞ marks amounts no mix can make. The traceback follows the chosen coins, and the end compares with taking the largest coin first, which loses on systems such as 1, 3, 4. Tested against exhaustive search on six coin systems and amounts 1 to 16.
- Cycle detection (intermediate path, after the topological sort): a depth-first walk marks nodes new, on the path (●) or finished (✓); an arrow back into the path closes a loop, which is then lit alone and named. Graphs for this topic turn one arrow around in about half the seeds, so both outcomes show. The quiz asks what the next arrow does. Tests check a loop is reported exactly when the topological sort cannot order every node, and that the listing returns the same loop.
- Fibonacci numbers as a one-row table (beginner path): each cell adds the two before it, and the last caption compares the n − 1 additions with the 2·F(n+1) − 1 calls plain recursion would make (counted in the tests). Floyd-Warshall (advanced path) fills the all-pairs cost table of a directed graph with negative weights, one intermediate node at a time; only improving cells are steps, and unreachable pairs read ∞. The graph is drawn above the table, with the pair being improved and the node the path now goes through lit. The tests compare its table with Bellman-Ford run from every node, and both listings with their traces.
- Shell sort: insertion sort on values a gap apart, the gap halved from n/2 to 1, so far-apart comparisons show on the bars. Its listing is checked against the trace for results, comparisons and swaps.
- Fundamentals chapter (`src/growth.ts`), now the first topic of the list: "How work grows (Big O)". The page runs one loop, a loop inside a loop and a halving loop for n = 2 to 64 and charts how many times each body ran, on a scale that grows with the largest count. The last step sums it up: n ×32 gives ×32, ×1024 and +5. The counts are tested against n, n² and ⌊log₂ n⌋.
- Huffman coding (`src/greedy.ts`): letters of a typed text become one-node trees weighted by their counts; the two lightest are picked and joined again and again, drawn as a forest that merges into one tree with 0 and 1 on its branches. The last steps show each letter's code and compare the bits with equal-length codes. Tested for prefix-free codes, a full tree, and the bit count against a separate two-queue Huffman on 150 texts.
- Greedy chapter (`src/greedy.ts`): activity selection on a day's timeline. The activities are listed by end time, each one is looked at, then kept or skipped, and a dashed line shows when the room is free again. Its quiz asks keep or skip before each decision. Tested against the best of every subset on 120 random days.
- Bellman-Ford (`src/network.ts`): shortest paths from A on a directed graph with negative weights. Each pass goes over every edge in turn and lowers the cost at its end when the edge gives a cheaper route; the edge that last improved a node stays green and the one it replaced is dashed. The run stops at the first pass that changes nothing. Edge weights are now drawn on directed graphs when they matter. Tested against Floyd-Warshall on 80 graphs, and the shown code against the trace.
- Trie (`src/trie.ts`): words that share prefixes share nodes; inserting, searching a word and asking for a prefix walk one letter at a time, with the path lit and a ring on the nodes where a word ends. A prefix of a word is shown not to be a word until it is inserted. Tested against a set of words on random inputs.
- AVL tree (`src/avl.ts`): keys arrive in rising order, the worst case of a plain search tree; each insert shows the comparisons, the height and balance check of every node on the way back up, and the single or double rotations, drawn on the tree. Tested on order, stored heights and balance after every insert, the four rotation cases, and every snapshot during a double rotation.
- Graphs on nodes and edges (`src/network.ts`): topological sort (Kahn), Kruskal's minimum spanning tree with union-find, and Prim's. Each node shows a live label (arrows still to come, group, cheapest known link); kept edges turn green, loop-closing ones are dashed. New data draws a new connected graph. Kruskal and Prim are tested against a brute-force minimum spanning tree.
- String matching chapter (`src/text-search.ts`): Knuth–Morris–Pratt with its prefix table built step by step, then the pattern sliding under the text; on a slide, the table entry that decides the jump is circled. The final caption compares its comparisons with the plain search, honestly (on short inputs the plain search can win). Learners type their own text and pattern.
- Backtracking chapter (`src/backtracking.ts`): N-Queens on a drawn board from 4 × 4 to 8 × 8. Every square tried is shown; a conflict draws a dashed line from the queen that attacks it; a dead end takes back the queen above. Tested against trying every permutation.
- Dynamic programming chapter (`src/dp.ts`): longest common subsequence, edit distance and 0/1 knapsack, drawn as tables filled cell by cell. Each fill lights the cells it reads, with arrows; a traceback then rebuilds the answer itself (the shared letters, the edit script, the chosen items). Learners can type their own pair of words. Tested against brute force.

- Traced stack, circular queue and singly linked list (`src/structures.ts`), with named pointers and tests against native models.
- Jump, interpolation, exponential and ternary search (`src/search-advanced.ts`).
- Counting, radix and bucket sort (`src/sorting-linear.ts`).
- Chained hash table with collisions and resizing (`src/hashtable.ts`); open-addressing hash table with linear probing and tombstones (`src/hashtable-open.ts`).
- Min-heap priority queue (`src/priority-queue.ts`) and binary search tree with insert, search, delete and in-order traversal (`src/bst.ts`), drawn as trees.
- Bubble sort stops early when a pass makes no swap, so its best case really is O(n).

### Fixes

- The play button showed "Pause" for one beat after the last step.
- Blocked browser storage could stop the welcome dialog code from running.

### Project

- Mission tracking documents: `PROJECT_PROGRESS.md`, `ROADMAP.md`, `CURRICULUM.md`, `DECISIONS.md`.
- 123 unit tests and 21 browser tests.

## [1.0.0]

- First release: six sorting algorithms, linear and binary search, breadth-first, depth-first and Dijkstra on a grid.
- Recorded traces with play, pause, step forward and back, restart and three speeds.
- Explanations and measures in English and French.
- Unit tests against native sorting and Bellman-Ford, browser tests, CI on every push.
