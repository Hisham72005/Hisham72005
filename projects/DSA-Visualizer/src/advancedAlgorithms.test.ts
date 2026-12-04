import { describe, expect, it } from "vitest";
import {
  avlBalance,
  avlInorder,
  avlSearchPath,
  createPathfindingSteps,
  insertAvl,
  insertRedBlack,
  redBlackInorder,
  redBlackSearchPath,
  type AvlNode,
  type RedBlackNode,
} from "./advancedAlgorithms";

function avlFrom(values: number[]): AvlNode | null {
  return values.reduce<AvlNode | null>((root, value) => insertAvl(root, value), null);
}

function redBlackFrom(values: number[]): RedBlackNode | null {
  return values.reduce<RedBlackNode | null>((root, value) => insertRedBlack(root, value), null);
}

function assertAvlInvariant(node: AvlNode | null): number {
  if (!node) return 0;
  const leftHeight = assertAvlInvariant(node.left);
  const rightHeight = assertAvlInvariant(node.right);
  expect(Math.abs(leftHeight - rightHeight)).toBeLessThanOrEqual(1);
  expect(node.height).toBe(1 + Math.max(leftHeight, rightHeight));
  return node.height;
}

function assertRedBlackInvariant(root: RedBlackNode | null): number {
  if (!root) return 1;
  expect(root.color).toBe("black");
  const walk = (node: RedBlackNode | null): number => {
    if (!node) return 1;
    if (node.color === "red") {
      expect(node.left?.color ?? "black").toBe("black");
      expect(node.right?.color ?? "black").toBe("black");
    }
    const leftHeight = walk(node.left);
    const rightHeight = walk(node.right);
    expect(leftHeight).toBe(rightHeight);
    return leftHeight + (node.color === "black" ? 1 : 0);
  };
  return walk(root);
}

describe("AVL tree", () => {
  it.each([
    [[30, 20, 10], 20],
    [[10, 20, 30], 20],
    [[30, 10, 20], 20],
    [[10, 30, 20], 20],
  ])("balances rotation sequence %j", (values, expectedRoot) => {
    const root = avlFrom(values);
    expect(root?.value).toBe(expectedRoot);
    assertAvlInvariant(root);
  });

  it("keeps larger insertion sequences balanced and sorted", () => {
    const root = avlFrom([50, 20, 70, 10, 30, 60, 80, 5, 15, 25, 35, 65, 75, 85, 1]);
    expect(avlInorder(root)).toEqual([1, 5, 10, 15, 20, 25, 30, 35, 50, 60, 65, 70, 75, 80, 85]);
    assertAvlInvariant(root);
  });

  it("ignores duplicate keys and returns a search path", () => {
    const root = avlFrom([40, 20, 60, 10, 30, 50, 70, 20]);
    expect(avlInorder(root)).toEqual([10, 20, 30, 40, 50, 60, 70]);
    expect(avlSearchPath(root, 50)).toEqual([40, 60, 50]);
  });

  it("handles an empty tree", () => {
    expect(avlInorder(null)).toEqual([]);
    expect(avlSearchPath(null, 5)).toEqual([]);
    expect(avlBalance(null)).toBe(0);
  });
});

describe("Red-Black tree", () => {
  it("preserves red-black invariants across varied insertion orders", () => {
    const sequences = [
      [10, 20, 30, 40, 50, 25],
      [50, 40, 30, 20, 10, 5],
      [7, 3, 18, 10, 22, 8, 11, 26, 2, 6, 13],
      [40, 20, 60, 10, 30, 50, 70, 5, 15, 25, 35],
    ];
    for (const values of sequences) {
      const root = redBlackFrom(values);
      expect(redBlackInorder(root)).toEqual([...values].sort((a, b) => a - b));
      assertRedBlackInvariant(root);
    }
  });

  it("ignores duplicate keys and searches correctly", () => {
    const root = redBlackFrom([40, 20, 60, 10, 30, 50, 70, 20]);
    expect(redBlackInorder(root)).toEqual([10, 20, 30, 40, 50, 60, 70]);
    expect(redBlackSearchPath(root, 50)).toEqual([40, 60, 50]);
  });

  it("handles an empty tree", () => {
    expect(redBlackInorder(null)).toEqual([]);
    expect(redBlackSearchPath(null, 5)).toEqual([]);
  });
});

describe("Dijkstra and A* pathfinding", () => {
  it.each(["Dijkstra", "A*"] as const)("finds the shortest path with %s", (method) => {
    const steps = createPathfindingSteps(method, "A", "G");
    const final = steps.at(-1)!;
    expect(final.path).toEqual(["A", "C", "F", "G"]);
    expect(final.distances.G).toBe(6);
    expect(final.visited).toContain("G");
  });

  it("handles start equal to goal", () => {
    const final = createPathfindingSteps("A*", "C", "C").at(-1)!;
    expect(final.path).toEqual(["C"]);
    expect(final.distances.C).toBe(0);
  });

  it("rejects unknown start or goal nodes", () => {
    expect(() => createPathfindingSteps("Dijkstra", "Z", "G")).toThrow("Unknown start node");
    expect(() => createPathfindingSteps("A*", "A", "Z")).toThrow("Unknown goal node");
  });

  it("includes a code line and distance snapshot in every step", () => {
    const steps = createPathfindingSteps("Dijkstra");
    expect(steps.every((step) => Number.isInteger(step.codeLine) && step.distances.A === 0)).toBe(true);
  });
});
