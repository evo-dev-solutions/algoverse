# AlgoVerse

[![CI](https://github.com/evo-dev-solutions/algoverse/actions/workflows/ci.yml/badge.svg)](https://github.com/evo-dev-solutions/algoverse/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](tsconfig.json)
[![Zero runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen.svg)](package.json)

**AlgoVerse brings computer science algorithms to life.** Pick a sort, a search or a shortest-path algorithm, press play or step through it, and go back when you want to see an earlier step. Every comparison, swap and visit is recorded, so the picture is always the real run of the algorithm.

Live demo: <https://evo-dev-solutions.netlify.app/algoverse/> (English by default, French via the **FR** button or `?lang=fr`).

![AlgoVerse in English](docs/screenshots/desktop.png)

![AlgoVerse in French](docs/screenshots/desktop-fr.png)

## What is inside

- **Sorting**: bubble, insertion, selection, merge, quick and heap sort.
- **Searching**: linear and binary search on sorted data, with a chosen value.
- **Graph search**: breadth-first, depth-first and Dijkstra on a grid with walls and costs.
- **Playback**: play, pause, step forward and back, restart, three speeds.
- **Explanations**: each step says what is happening and what the highlighted cells mean.

## Quick start

```bash
npm install
npm run dev        # watch build into dist/
npm run build      # production build
npm test           # unit tests (node:test)
npm run test:e2e   # browser tests (Playwright; set CHROME_PATH to use a local Chrome)
npm run check      # typecheck, lint, unit tests, build, e2e
```

## Design

| Part      | File                         | Notes                                                                         |
| --------- | ---------------------------- | ----------------------------------------------------------------------------- |
| Sorting   | `src/sorting.ts`             | algorithms record snapshots of the array; the interface replays them          |
| Graphs    | `src/graphs.ts`              | grid, neighbours, one search loop for breadth-first, depth-first and Dijkstra |
| Random    | `src/rng.ts`                 | seeded generator, so every data set can be reproduced                         |
| Interface | `src/main.ts`, `src/i18n.ts` | canvas drawing, controls, playback, measures; text through `textContent`      |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how traces work and what the tests check.

## Limits

- Teaching model: arrays of up to 40 values and a 12 by 8 grid.
- Costs are added when a cell is entered; the start cell is free. Breadth-first and depth-first ignore costs when choosing their order.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and run `npm run check` first. Security reports: see [SECURITY.md](SECURITY.md).

## Licence

MIT. See [LICENSE](LICENSE).

Open source by Evo Dev Solutions: Engineering the extraordinary.
