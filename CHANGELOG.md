# Changelog

All notable changes are listed here. The project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

- Traced stack, circular queue and singly linked list (`src/structures.ts`), with named pointers and tests against native models.
- Jump, interpolation, exponential and ternary search (`src/search-advanced.ts`), all in the search menu.
- Counting, radix and bucket sort (`src/sorting-linear.ts`), all in the sorting menu.
- Chained hash table with traces, collisions and resizing (`src/hashtable.ts`).
- Min-heap priority queue with traces (`src/priority-queue.ts`), drawn as a tree in the data structures menu.
- Open-addressing hash table with linear probing and tombstones (`src/hashtable-open.ts`), tested against a native Set; not yet drawn.
- Binary search tree with traced insert, search, delete (all three cases) and in-order traversal (`src/bst.ts`); not yet drawn.
- Data structures menu: stack, circular queue, linked list and hash table are drawn on the canvas from scripted runs (`src/structure-demo.ts`).
- Mission tracking documents: `PROJECT_PROGRESS.md`, `ROADMAP.md`, `CURRICULUM.md`, `DECISIONS.md`.

## [1.0.0]

- First release: six sorting algorithms, linear and binary search, breadth-first, depth-first and Dijkstra on a grid.
- Recorded traces with play, pause, step forward and back, restart and three speeds.
- Explanations and measures in English and French.
- Unit tests against native sorting and Bellman-Ford, browser tests, CI on every push.
