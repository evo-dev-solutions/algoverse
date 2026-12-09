# Architecture

## Traces

An algorithm does not draw anything. It returns a **trace**: a list of snapshots taken at each comparison, swap, write or visit.

- Array algorithms record `ArrayStep` values: the array, the positions being looked at, the positions already in place, the action and two counters.
- Graph searches record `GraphStep` values: the current cell, visited cells, the waiting list, best known distances and, at the end, the path.

Because every step is a complete snapshot, Back is just an index change. Merge sort is the one exception to "every snapshot is a permutation": it overwrites positions while its halves wait in a buffer. Its final state is still checked.

## Modules added in the curriculum expansion

- `src/structures.ts`: stack, circular queue and singly linked list. Each operation records full snapshots with named pointers (TOP, FRONT, REAR, HEAD) in `StructureStep`. Overflow and underflow are recorded as `error` steps and never change the contents.
- `src/search-advanced.ts`: jump, interpolation, exponential and ternary search, recorded with the shared `Recorder` from `sorting.ts`.
- `src/hashtable.ts`: chained hash table. Each step copies every bucket, so chains and collisions can be replayed.
- `src/sorting-linear.ts`: counting, radix and bucket sort. These never compare two values; the counter counts each element read. Bucket sort traces its distribution and write-back, not the insertion inside a bucket.

The interface merges these registries with the original ones (`SORT_ALGOS`, `SEARCH_ALGOS` in `src/main.ts`). Structures are scripted by `src/structure-demo.ts` and drawn by `drawStructure`.

## Dynamic programming tables

`src/dp.ts` records `DpStep` values: the whole table (null where nothing is written yet), the cell being written or visited, the cells it reads, and the traceback path with the cells that belong to the answer. Every fill writes exactly one cell and reads only filled ones; the tests check both on every step. The traceback steps carry what they found (a shared letter, an edit, an item), so the edit script can be replayed from the trace alone. `drawTable` in `src/main.ts` draws the labels, values, highlights and arrows from one step.

## Backtracking

`src/backtracking.ts` records `QueensStep` values for N-Queens: the column of each placed queen, the square tried, the queen that attacks it on a conflict, and counters for squares tried and queens taken back. `drawBoard` in `src/main.ts` draws the board, the queens (as a drawn crown), the tried square and the line of attack.

## String matching

`src/text-search.ts` records `KmpStep` values: the phase (prefix table or search), the table so far, the positions compared in the text and the pattern, where the pattern sits under the text, the outcome of the comparison and the matches found. It also counts what the plain search would compare on the same input, so the page can say when KMP is worth it. `drawText` in `src/main.ts` draws the rows.

## Graphs on nodes and edges

`src/network.ts` generates a connected graph on seven fixed places (a random spanning tree of non-crossing candidate edges, plus more at random) and records `NetStep` values: a state per node and per edge, a label per node, the output so far and the total weight. A directed version points every edge along a random order, so it has no cycle. The catalog marks these topics with `view: 'network'`, so they sit in the graph category but use `drawNetwork`.

## Quiz

`src/quiz.ts` builds "predict the next step" questions from an array trace: it asks on a comparison, and the answer is the action of the step that really follows. The choices are the actions that ever follow a comparison in that trace, so the quiz cannot disagree with the animation.

## Code listings

`src/listings.ts` holds a TypeScript listing per topic, with its example arguments and expected result. A line that does a kind of step ends with a marker in its comment, such as `// @swap` or `// @tr_kmp_slide`: a step's action, its caption key, or a tag. `parseListing` strips the markers and records which line each one points at; `lineFor` picks the line for a step from its most specific key (tag, then caption key, then action). Steps carry a `tag` when the action or caption alone would point at the wrong line: a quick-sort pivot swap, a heap-sort extraction, merge sort's leftover copies, a second probe in a search, the counting pass of a linear sort, or a miss in a linked list's `find` rather than its `delete`. A class listing (stack, queue, linked list) shows its example as calls on one object, and the tests run random operations on it and on the traced structure and compare every answer. `src/code-panel.ts` draws the card and the one-line strip under the caption, and scrolls only the code box, never the page.

`tests/unit/listings.test.ts` compiles every listing with esbuild and runs it on random inputs. Each run must return what the traced algorithm returns. For sorts, searches and KMP it must also do the same work: values are boxed to count comparisons, and the array is wrapped to count reads, writes and swaps. Every non-start step must light a line, every marker must be reached by some step, and every tag must have its own line.

## Algorithms and what the tests check

| Algorithm                                        | Test against                                                                                                                                                      |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bubble, insertion, selection, merge, quick, heap | native `Array.prototype.sort` over many seeds and sizes; the input array is not changed                                                                           |
| Linear and binary search                         | each other on sorted data; binary search stays within log2(n) + 1 comparisons                                                                                     |
| Breadth-first search                             | the expected hop count on an open grid                                                                                                                            |
| Dijkstra                                         | Bellman-Ford over 60 random grids                                                                                                                                 |
| Breadth-first and depth-first                    | they find a valid path exactly when one exists                                                                                                                    |
| Stack, circular queue, linked list               | a native array model over random operations; overflow, underflow, wrap-around, pointers                                                                           |
| Jump, interpolation, exponential, ternary search | every present value is found at its index; misses reported; comparison-count bounds                                                                               |
| Counting and radix sort                          | native sort over many seeds and sizes; duplicates; negatives (counting); input unchanged                                                                          |
| Longest common subsequence                       | every subsequence of the first word (brute force); the rebuilt answer is in both words                                                                            |
| Edit distance                                    | the plain recursion; the traceback replayed as edits turns the first word into the second                                                                         |
| 0/1 knapsack                                     | every subset of items; the chosen items fit and add up to the answer                                                                                              |
| N-Queens                                         | the first safe permutation in column order; placed queens never attack; every conflict is real                                                                    |
| Knuth–Morris–Pratt                               | the plain search over 300 random cases (overlaps included); the prefix table against its definition; the text index never moves back; at most 2n + 2m comparisons |
| Kruskal, Prim                                    | a brute-force minimum spanning tree over every set of V − 1 edges, on 60 graphs; kept edges span without a loop; every skipped edge joins one group               |
| Topological sort                                 | every node once, and each edge points forward in the order, on 60 graphs                                                                                          |
| Code listings                                    | the traced algorithm on random inputs: same result; for sorts, searches and KMP the same comparisons, swaps, writes and letter reads; every step lights a line    |

## Interface

`src/main.ts` keeps the recorded trace and an index. Drawing uses the current step only: bars for arrays, cells for grids. Playback is a timer that moves the index forward, stopping at the last step.
