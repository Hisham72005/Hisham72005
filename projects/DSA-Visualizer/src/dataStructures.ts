export type TreeNode = {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
};

export type TraversalMethod = "BFS" | "DFS";

export type GraphStep = {
  current: string | null;
  visited: string[];
  frontier: string[];
  message: string;
  codeLine?: number;
};

export const GRAPH_NODES = ["A", "B", "C", "D", "E", "F", "G"] as const;
export const GRAPH_EDGES: readonly [string, string][] = [
  ["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["C", "G"], ["D", "E"], ["E", "F"],
];
export const GRAPH_POSITIONS: Record<string, { x: number; y: number }> = {
  A: { x: 250, y: 38 },
  B: { x: 125, y: 112 },
  C: { x: 375, y: 112 },
  D: { x: 65, y: 218 },
  E: { x: 185, y: 218 },
  F: { x: 315, y: 218 },
  G: { x: 435, y: 218 },
};

export function insertBst(root: TreeNode | null, value: number): TreeNode {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) return { ...root, left: insertBst(root.left, value) };
  if (value > root.value) return { ...root, right: insertBst(root.right, value) };
  return root;
}

export function bstSearchPath(root: TreeNode | null, target: number): number[] {
  const path: number[] = [];
  let current = root;
  while (current) {
    path.push(current.value);
    if (current.value === target) break;
    current = target < current.value ? current.left : current.right;
  }
  return path;
}

export function inorderTraversal(root: TreeNode | null): number[] {
  const values: number[] = [];
  const visit = (node: TreeNode | null): void => {
    if (!node) return;
    visit(node.left);
    values.push(node.value);
    visit(node.right);
  };
  visit(root);
  return values;
}

function makeAdjacency(): Map<string, string[]> {
  const adjacency = new Map<string, string[]>(GRAPH_NODES.map((node) => [node, []]));
  for (const [from, to] of GRAPH_EDGES) {
    adjacency.get(from)!.push(to);
    adjacency.get(to)!.push(from);
  }
  for (const neighbours of adjacency.values()) neighbours.sort();
  return adjacency;
}

export function createGraphTraversal(method: TraversalMethod, start = "A"): GraphStep[] {
  if (!GRAPH_NODES.includes(start as (typeof GRAPH_NODES)[number])) {
    throw new Error(`Unknown start node: ${start}`);
  }

  const adjacency = makeAdjacency();
  const visited = new Set<string>();
  const steps: GraphStep[] = [{
    current: null,
    visited: [],
    frontier: [start],
    message: `Start ${method} traversal at node ${start}.`,
    codeLine: 0,
  }];

  if (method === "BFS") {
    const queue = [start];
    visited.add(start);
    while (queue.length) {
      const current = queue.shift()!;
      steps.push({
        current,
        visited: [...visited],
        frontier: [...queue],
        message: `Visit node ${current}. Inspect its unvisited neighbours in alphabetical order.`,
        codeLine: 3,
      });
      for (const neighbour of adjacency.get(current) ?? []) {
        if (visited.has(neighbour)) continue;
        visited.add(neighbour);
        queue.push(neighbour);
        steps.push({
          current,
          visited: [...visited],
          frontier: [...queue],
          message: `Discover ${neighbour} from ${current} and add it to the queue.`,
          codeLine: 6,
        });
      }
    }
  } else {
    const stack = [start];
    const discovered = new Set<string>([start]);
    while (stack.length) {
      const current = stack.pop()!;
      visited.add(current);
      steps.push({
        current,
        visited: [...visited],
        frontier: [...stack],
        message: `Pop and visit node ${current}. Add unvisited neighbours to the stack.`,
        codeLine: 2,
      });
      const neighbours = (adjacency.get(current) ?? [])
        .filter((node) => !discovered.has(node))
        .reverse();
      for (const neighbour of neighbours) {
        discovered.add(neighbour);
        stack.push(neighbour);
      }
      if (neighbours.length) {
        steps.push({
          current,
          visited: [...visited],
          frontier: [...stack],
          message: `Push ${neighbours.slice().reverse().join(", ")} so the next branch is explored depth-first.`,
          codeLine: 5,
        });
      }
    }
  }

  steps.push({
    current: null,
    visited: [...visited],
    frontier: [],
    message: `${method} complete. Visited ${visited.size} nodes.`,
    codeLine: 0,
  });
  return steps;
}
