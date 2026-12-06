# Architecture

## Traces

An algorithm does not draw anything. It returns a **trace**: a list of snapshots taken at each comparison, swap, write or visit.

- Array algorithms record `ArrayStep` values: the array, the positions being looked at, the positions already in place, the action and two counters.
- Graph searches record `GraphStep` values: the current cell, visited cells, the waiting list, best known distances and, at the end, the path.

Because every step is a complete snapshot, Back is just an index change. Merge sort is the one exception to "every snapshot is a permutation": it overwrites positions while its halves wait in a buffer. Its final state is still checked.

## Modules added in the curriculum expansion

- `src/structures.ts`: stack, circular queue and singly linked list. Each operation records full snapshots with named pointers (TOP, FRONT, REAR, HEAD) in `StructureStep`. Overflow and underflow are recorded as `error` steps and never change the contents.
- `src/search-advanced.ts`: jump, interpolation, exponential and ternary search, recorded with the shared `Recorder` from `sorting.ts`.
- `src/hashtable.ts`: chained hash table. Each step copies every bucket, so chains and collisions can be replayed. Not drawn in the interface yet.
- `src/sorting-linear.ts`: counting, radix and bucket sort. These never compare two values; the counter counts each element read. Bucket sort traces its distribution and write-back, not the insertion inside a bucket.

The interface merges these registries with the original ones (`SORT_ALGOS`, `SEARCH_ALGOS` in `src/main.ts`). Structures in `src/structures.ts` have their own step type and are not yet drawn in the interface; that is the next lot.

## Algorithms and what the tests check

| Algorithm                                        | Test against                                                                             |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Bubble, insertion, selection, merge, quick, heap | native `Array.prototype.sort` over many seeds and sizes; the input array is not changed  |
| Linear and binary search                         | each other on sorted data; binary search stays within log2(n) + 1 comparisons            |
| Breadth-first search                             | the expected hop count on an open grid                                                   |
| Dijkstra                                         | Bellman-Ford over 60 random grids                                                        |
| Breadth-first and depth-first                    | they find a valid path exactly when one exists                                           |
| Stack, circular queue, linked list               | a native array model over random operations; overflow, underflow, wrap-around, pointers  |
| Jump, interpolation, exponential, ternary search | every present value is found at its index; misses reported; comparison-count bounds      |
| Counting and radix sort                          | native sort over many seeds and sizes; duplicates; negatives (counting); input unchanged |

## Interface

`src/main.ts` keeps the recorded trace and an index. Drawing uses the current step only: bars for arrays, cells for grids. Playback is a timer that moves the index forward, stopping at the last step.
