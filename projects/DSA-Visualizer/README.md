# AlgoLab — Data Structures & Algorithms Visualizer

An interactive learning lab for exploring classic sorting and searching algorithms through animated, step-by-step execution.

**Stack:** React 18 · TypeScript · Vite · CSS · Vitest

## Features

- **Five sorting algorithms:** Bubble, Selection, Insertion, Merge, and Quick Sort.
- **Two searching algorithms:** Linear Search and Binary Search.
- Step-by-step playback with play, pause, previous, next, reset, and replay controls.
- Adjustable animation speed and dataset size.
- Random array generation and configurable search target.
- Live operation counters for comparisons, swaps, and writes.
- Big-O complexity notes, stability information, and algorithm explanations.
- Responsive interface and reduced-motion support.
- Unit tests for correctness, duplicates, empty arrays, sorted inputs, and search results.

## Run locally

Requirements: Node.js 20 or newer and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Test and build

```sh
npm test
npm run build
npm run preview
```

## Algorithms and complexity

| Algorithm | Best | Average | Worst | Auxiliary space | Stable |
|---|---:|---:|---:|---:|:---:|
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) | No |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) average | No |
| Linear Search | O(1) | O(n) | O(n) | O(1) | — |
| Binary Search | O(1) | O(log n) | O(log n) | O(1) iterative | — |

The binary-search visualizer sorts a copy of the input before searching. Its displayed search comparison count excludes preprocessing; the sorting step is explained in the UI.

Quick Sort uses a last-element pivot with Lomuto partitioning. The displayed O(log n) auxiliary space is the average recursion-stack depth; worst-case stack space is O(n).

## How the visualizer works

The algorithm layer is deliberately separate from React. Each algorithm produces a sequence of immutable snapshots containing:

- The array state at that moment
- Active and comparing indices
- Sorted indices or the current pivot
- A plain-language explanation
- Cumulative comparison, swap, and write counters

The React interface plays these snapshots at a user-controlled interval. This makes the algorithms independently testable and keeps animation concerns out of the algorithm implementations.

## Project structure

```text
DSA-Visualizer/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig*.json
└── src/
    ├── algorithms.ts
    ├── algorithms.test.ts
    ├── App.tsx
    ├── main.tsx
    └── styles.css
```

## Learning objectives

- Compare algorithmic time and space complexity.
- Understand divide-and-conquer through Merge Sort and Quick Sort.
- Observe the difference between comparisons, swaps, and writes.
- See why Binary Search requires sorted input.
- Connect a pure algorithm implementation to a reusable UI.

## Limitations and next steps

This is a teaching visualizer, not a benchmark tool. Animation timers, browser rendering, and snapshot creation add overhead, so the counters describe algorithm operations rather than real CPU time.

Potential extensions:
- Stack, queue, linked-list, tree, and graph visualizations.
- BFS, DFS, Dijkstra, and A* pathfinding.
- Code panel with synchronized line highlighting.
- Custom array input and deterministic random seeds.
- Accessibility improvements and browser end-to-end tests.

## Author

Hisham72005 · Computer Science & Engineering · Daffodil International University

[GitHub profile](https://github.com/Hisham72005)