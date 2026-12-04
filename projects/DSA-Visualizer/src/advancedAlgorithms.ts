export type AvlNode = {
  value: number;
  height: number;
  left: AvlNode | null;
  right: AvlNode | null;
};

const avlHeight = (node: AvlNode | null): number => node?.height ?? 0;
const updateAvlHeight = (node: AvlNode): AvlNode => ({
  ...node,
  height: 1 + Math.max(avlHeight(node.left), avlHeight(node.right)),
});

export function avlBalance(node: AvlNode | null): number {
  return node ? avlHeight(node.left) - avlHeight(node.right) : 0;
}

function rotateAvlRight(root: AvlNode): AvlNode {
  const pivot = root.left!;
  const moved = { ...root, left: pivot.right };
  const right = updateAvlHeight(moved);
  return updateAvlHeight({ ...pivot, right });
}

function rotateAvlLeft(root: AvlNode): AvlNode {
  const pivot = root.right!;
  const moved = { ...root, right: pivot.left };
  const left = updateAvlHeight(moved);
  return updateAvlHeight({ ...pivot, left });
}

export function insertAvl(root: AvlNode | null, value: number): AvlNode {
  if (!root) return { value, height: 1, left: null, right: null };
  if (value < root.value) {
    root = { ...root, left: insertAvl(root.left, value) };
  } else if (value > root.value) {
    root = { ...root, right: insertAvl(root.right, value) };
  } else {
    return root;
  }

  root = updateAvlHeight(root);
  const balance = avlBalance(root);

  if (balance > 1 && value < root.left!.value) return rotateAvlRight(root);
  if (balance < -1 && value > root.right!.value) return rotateAvlLeft(root);
  if (balance > 1 && value > root.left!.value) {
    return rotateAvlRight({ ...root, left: rotateAvlLeft(root.left!) });
  }
  if (balance < -1 && value < root.right!.value) {
    return rotateAvlLeft({ ...root, right: rotateAvlRight(root.right!) });
  }
  return root;
}

export function avlSearchPath(root: AvlNode | null, target: number): number[] {
  const path: number[] = [];
  let current = root;
  while (current) {
    path.push(current.value);
    if (current.value === target) break;
    current = target < current.value ? current.left : current.right;
  }
  return path;
}

export function avlInorder(root: AvlNode | null): number[] {
  const values: number[] = [];
  const visit = (node: AvlNode | null): void => {
    if (!node) return;
    visit(node.left);
    values.push(node.value);
    visit(node.right);
  };
  visit(root);
  return values;
}

export type NodeColor = "red" | "black";
export type RedBlackNode = {
  value: number;
  color: NodeColor;
  left: RedBlackNode | null;
  right: RedBlackNode | null;
};

const isRed = (node: RedBlackNode | null): boolean => node?.color === "red";

function rotateRedBlackLeft(root: RedBlackNode): RedBlackNode {
  const pivot = root.right!;
  const left: RedBlackNode = { ...root, right: pivot.left, color: "red" };
  return { ...pivot, left, color: root.color };
}

function rotateRedBlackRight(root: RedBlackNode): RedBlackNode {
  const pivot = root.left!;
  const right: RedBlackNode = { ...root, left: pivot.right, color: "red" };
  return { ...pivot, right, color: root.color };
}

function flipRedBlackColors(root: RedBlackNode): RedBlackNode {
  const toggle = (color: NodeColor): NodeColor => color === "red" ? "black" : "red";
  return {
    ...root,
    color: toggle(root.color),
    left: root.left ? { ...root.left, color: toggle(root.left.color) } : null,
    right: root.right ? { ...root.right, color: toggle(root.right.color) } : null,
  };
}

export function insertRedBlack(root: RedBlackNode | null, value: number): RedBlackNode {
  const insert = (node: RedBlackNode | null): RedBlackNode => {
    if (!node) return { value, color: "red", left: null, right: null };
    if (value < node.value) node = { ...node, left: insert(node.left) };
    else if (value > node.value) node = { ...node, right: insert(node.right) };
    else return node;

    if (isRed(node.right) && !isRed(node.left)) node = rotateRedBlackLeft(node);
    if (isRed(node.left) && isRed(node.left?.left ?? null)) node = rotateRedBlackRight(node);
    if (isRed(node.left) && isRed(node.right)) node = flipRedBlackColors(node);
    return node;
  };

  const next = insert(root);
  return next.color === "black" ? next : { ...next, color: "black" };
}

export function redBlackSearchPath(root: RedBlackNode | null, target: number): number[] {
  const path: number[] = [];
  let current = root;
  while (current) {
    path.push(current.value);
    if (current.value === target) break;
    current = target < current.value ? current.left : current.right;
  }
  return path;
}

export function redBlackInorder(root: RedBlackNode | null): number[] {
  const values: number[] = [];
  const visit = (node: RedBlackNode | null): void => {
    if (!node) return;
    visit(node.left);
    values.push(node.value);
    visit(node.right);
  };
  visit(root);
  return values;
}

export const WEIGHTED_GRAPH_EDGES: readonly [string, string, number][] = [
  ["A", "B", 2], ["A", "C", 2], ["B", "D", 2], ["B", "E", 2],
  ["C", "F", 2], ["C", "G", 5], ["D", "E", 2], ["E", "F", 2], ["F", "G", 2],
];

const GRID_COORDS: Record<string, { x: number; y: number }> = {
  A: { x: 0, y: 0 },
  B: { x: -1, y: 1 },
  C: { x: 1, y: 1 },
  D: { x: -2, y: 2 },
  E: { x: 0, y: 2 },
  F: { x: 2, y: 2 },
  G: { x: 3, y: 3 },
};

export type PathfindingMethod = "Dijkstra" | "A*";
export type PathfindingStep = {
  current: string | null;
  visited: string[];
  frontier: string[];
  distances: Record<string, number>;
  path: string[];
  codeLine: number;
  message: string;
};

function manhattanDistance(from: string, to: string): number {
  const a = GRID_COORDS[from];
  const b = GRID_COORDS[to];
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function createPathfindingSteps(
  method: PathfindingMethod,
  start = "A",
  goal = "G",
): PathfindingStep[] {
  const known = new Set(Object.keys(GRID_COORDS));
  if (!known.has(start)) throw new Error(`Unknown start node: ${start}`);
  if (!known.has(goal)) throw new Error(`Unknown goal node: ${goal}`);

  const adjacency = new Map<string, { node: string; weight: number }[]>(
    [...known].map((node) => [node, []]),
  );
  for (const [from, to, weight] of WEIGHTED_GRAPH_EDGES) {
    adjacency.get(from)!.push({ node: to, weight });
    adjacency.get(to)!.push({ node: from, weight });
  }

  const distances = Object.fromEntries([...known].map((node) => [node, Infinity]));
  const previous = new Map<string, string>();
  const open = new Set<string>([start]);
  const closed = new Set<string>();
  distances[start] = 0;
  const heuristic = (node: string) => method === "A*" ? manhattanDistance(node, goal) : 0;
  const priority = (node: string) => distances[node] + heuristic(node);
  const frontier = () => [...open].sort((a, b) => priority(a) - priority(b) || distances[a] - distances[b] || a.localeCompare(b));
  const steps: PathfindingStep[] = [{
    current: null,
    visited: [],
    frontier: [start],
    distances: { ...distances },
    path: [],
    codeLine: 0,
    message: `${method} starts at ${start}; the goal is ${goal}.`,
  }];

  let foundPath: string[] = [];
  while (open.size > 0) {
    const current = frontier()[0];
    open.delete(current);
    if (closed.has(current)) continue;
    closed.add(current);
    steps.push({
      current,
      visited: [...closed],
      frontier: frontier(),
      distances: { ...distances },
      path: [],
      codeLine: 2,
      message: method === "A*"
        ? `Select ${current}, the frontier node with the lowest f = g + h score.`
        : `Select ${current}, the frontier node with the lowest known distance.`,
    });

    if (current === goal) {
      let cursor: string | undefined = goal;
      while (cursor) {
        foundPath.unshift(cursor);
        cursor = previous.get(cursor);
      }
      steps.push({
        current,
        visited: [...closed],
        frontier: frontier(),
        distances: { ...distances },
        path: [...foundPath],
        codeLine: 3,
        message: `Reached ${goal}. Reconstruct the shortest path: ${foundPath.join(" → ")} (cost ${distances[goal]}).`,
      });
      break;
    }

    for (const edge of adjacency.get(current) ?? []) {
      if (closed.has(edge.node)) continue;
      const candidate = distances[current] + edge.weight;
      if (candidate < distances[edge.node]) {
        distances[edge.node] = candidate;
        previous.set(edge.node, current);
        open.add(edge.node);
        steps.push({
          current,
          visited: [...closed],
          frontier: frontier(),
          distances: { ...distances },
          path: [],
          codeLine: method === "A*" ? 6 : 6,
          message: `Relax ${current} → ${edge.node}: distance becomes ${candidate} (edge weight ${edge.weight}).`,
        });
      }
    }
  }

  if (!foundPath.length) {
    steps.push({
      current: null,
      visited: [...closed],
      frontier: frontier(),
      distances: { ...distances },
      path: [],
      codeLine: 3,
      message: `No path exists from ${start} to ${goal}.`,
    });
  }
  return steps;
}
