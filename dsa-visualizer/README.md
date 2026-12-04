# DSA Lab — Algorithm Visualizer

An interactive browser playground for learning sorting and searching algorithms. Built with vanilla JavaScript (ES modules), HTML, and CSS to keep the algorithm implementations visible and dependency-free.

## Features

- Step-by-step animations with Play, Pause, Step, and Reset.
- Adjustable array size and playback speed.
- Bubble, Selection, Insertion, Merge, and Quick sort.
- Linear and Binary search with a configurable target.
- Live comparisons, swaps, search position, and operation counter.
- Big-O best, average, worst, and auxiliary-space notes.
- Responsive layout and accessible status announcements.
- Node.js built-in test suite for algorithm correctness.

## Run locally

Requires Node.js 20+ and Python 3 (for the static server).

```sh
cd dsa-visualizer
npm test
npm run serve
```

Open http://localhost:5173 in your browser.

You can also serve this folder with any static HTTP server. ES modules should be loaded over HTTP rather than opening index.html as a file.

## Algorithms and complexity

| Algorithm | Best | Average | Worst | Extra space |
|---|---:|---:|---:|---:|
| Bubble sort (optimized) | O(n) | O(n²) | O(n²) | O(1) |
| Selection sort | O(n²) | O(n²) | O(n²) | O(1) |
| Insertion sort | O(n) | O(n²) | O(n²) | O(1) |
| Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick sort (last-element pivot) | O(n log n) | O(n log n) | O(n²) | O(log n) average recursion |
| Linear search | O(1) | O(n) | O(n) | O(1) |
| Binary search | O(1) | O(log n) | O(log n) | O(1) |

The quick-sort implementation uses the last element as pivot; sorted or reverse-sorted inputs can therefore trigger worst-case recursion depth. The visualizer uses small arrays to make each operation easy to follow.

## Project structure

```text
dsa-visualizer/
├── index.html
├── styles.css
├── package.json
├── README.md
├── src/
│   ├── algorithms.js
│   └── app.js
└── tests/
    └── algorithms.test.js
```

## Learning goals

- Understand how comparisons, swaps, partitions, and merges transform an array.
- Compare time and space complexity across algorithm families.
- Connect abstract pseudocode to observable program state.
- Practice JavaScript modules, generators, DOM events, and automated tests.

## Limitations and next steps

This is a learning-focused MVP, not a benchmark tool. Operation counts represent yielded visualization steps, not hardware-level instruction counts. Planned improvements include graph traversal (BFS/DFS), data structures (stack, queue, linked list, BST), custom array input, keyboard accessibility, and Playwright browser tests.

## License

MIT
