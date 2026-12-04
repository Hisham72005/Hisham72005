# AlgoLab — Data Structures & Algorithms Visualizer

An interactive learning lab for exploring classic algorithms and core data structures through animated, step-by-step execution.

**Stack:** React 18 · TypeScript · Vite · CSS · Vitest

## Features

### Algorithms
- **Five sorting algorithms:** Bubble, Selection, Insertion, Merge, and Quick Sort.
- **Two searching algorithms:** Linear Search and Binary Search.
- Step-by-step playback with play, pause, previous, next, reset, and replay controls.
- Adjustable animation speed and dataset size.
- Random array generation and configurable search target.
- Live operation counters for comparisons, swaps, and writes.
- Big-O complexity notes, stability information, and algorithm explanations.

### Data structures
- **Stack:** push and pop with Last In, First Out (LIFO) behavior.
- **Queue:** enqueue and dequeue with First In, First Out (FIFO) behavior.
- **Singly linked list:** insert at head or tail, search, and delete by value.
- **Binary Search Tree:** insert, search-path highlighting, and inorder traversal; duplicate keys are ignored.
- **Graph traversal:** animated Breadth-First Search (BFS) and Depth-First Search (DFS), with current node, visited nodes, and frontier/stack state.

### Engineering quality
- Responsive dark interface and reduced-motion support.
- Algorithm and data-structure logic separated from the React UI.
- Vitest coverage for sorting/searching, BST operations, and graph traversal.
- GitHub Actions CI runs tests and the TypeScript/Vite production build.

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

## Data-structure behavior and complexity

| Structure / operation | Time complexity | Notes |
|---|---:|---|
| Stack push / pop | O(1) | Array-backed demonstration |
| Queue enqueue / dequeue | O(1) | Array-backed demonstration; dequeue copies the remaining JS array |
| Linked list insert at head | O(1) | Singly linked-list concept |
| Linked list insert at tail | O(n) | Traverses to the end |
| Linked list search / delete | O(n) | Linear traversal |
| BST insert / search | O(h) | h is tree height; O(log n) average, O(n) worst case |
| BST inorder traversal | O(n) | Visits every node in sorted order |
| BFS / DFS | O(V + E) | Adjacency-list traversal |

The stack, queue, and linked-list panels use arrays as a concise visual state model; the linked-list panel demonstrates pointer order conceptually rather than allocating JavaScript node objects. The BST is represented by actual recursive nodes. The graph is a fixed, undirected teaching graph with deterministic alphabetical neighbor ordering.
These rows describe the conventional abstract data-type costs. The React demo uses immutable state updates and array copies for rendering, so the UI's actual update work includes copying overhead; it is intended to teach operation semantics, not benchmark runtime.


## How the visualizer works

The sorting/searching algorithm layer and the data-structure operations are separated from React. Algorithms produce immutable snapshots containing the current values, active/comparing nodes, explanation text, and operation metrics. The React interface plays those snapshots at a user-controlled interval.

Graph traversals produce ordered snapshots containing the current node, visited sequence, and frontier. This makes traversal behavior deterministic and unit-testable independently of the animation.

## Project structure

```text
DSA-Visualizer/
├── index.html
├── package.json
├── vite.config.ts
└── src/
    ├── algorithms.ts
    ├── algorithms.test.ts
    ├── dataStructures.ts
    ├── dataStructures.test.ts
    ├── App.tsx
    ├── DataStructures.tsx
    ├── data-structures.css
    ├── main.tsx
    └── styles.css
```

## Learning objectives

- Compare algorithmic time and space complexity.
- Understand divide-and-conquer through Merge Sort and Quick Sort.
- Observe the difference between comparisons, swaps, and writes.
- See why Binary Search requires sorted input.
- Understand LIFO and FIFO behavior.
- Trace pointer-style linked-list operations.
- Understand BST ordering and inorder traversal.
- Compare BFS queue-based exploration with DFS stack-based exploration.
- Connect pure TypeScript logic to a reusable React interface.

## Limitations and next steps

This is a teaching visualizer, not a benchmark tool. Animation timers, browser rendering, and snapshot creation add overhead, so the counters describe algorithm operations rather than real CPU time.

Potential extensions:
- BST deletion and AVL/Red-Black tree balancing.
- Custom graph editor and weighted graphs.
- Dijkstra and A* pathfinding.
- Synchronized pseudocode/source highlighting.
- Custom array input and deterministic random seeds.
- Browser end-to-end tests and keyboard-accessibility review.

## Author

Hisham72005 · Computer Science & Engineering · Daffodil International University

[GitHub profile](https://github.com/Hisham72005)
