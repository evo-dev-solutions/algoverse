# Architecture

## Traces

An algorithm does not draw anything. It returns a **trace**: a list of snapshots taken at each comparison, swap, write or visit.

- Array algorithms record `ArrayStep` values: the array, the positions being looked at, the positions already in place, the action and two counters.
- Graph searches record `GraphStep` values: the current cell, visited cells, the waiting list, best known distances and, at the end, the path.

Because every step is a complete snapshot, Back is just an index change. Merge sort is the one exception to "every snapshot is a permutation": it overwrites positions while its halves wait in a buffer. Its final state is still checked.

## Algorithms and what the tests check

| Algorithm                                        | Test against                                                                            |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Bubble, insertion, selection, merge, quick, heap | native `Array.prototype.sort` over many seeds and sizes; the input array is not changed |
| Linear and binary search                         | each other on sorted data; binary search stays within log2(n) + 1 comparisons           |
| Breadth-first search                             | the expected hop count on an open grid                                                  |
| Dijkstra                                         | Bellman-Ford over 60 random grids                                                       |
| Breadth-first and depth-first                    | they find a valid path exactly when one exists                                          |

## Interface

`src/main.ts` keeps the recorded trace and an index. Drawing uses the current step only: bars for arrays, cells for grids. Playback is a timer that moves the index forward, stopping at the last step.
