import { describe, expect, it } from "vitest";
import {
  bstSearchPath,
  createGraphTraversal,
  inorderTraversal,
  insertBst,
  type TreeNode,
} from "./dataStructures";

function treeFrom(values: number[]): TreeNode | null {
  return values.reduce<TreeNode | null>((root, value) => insertBst(root, value), null);
}

describe("binary search tree", () => {
  it("inserts values and returns sorted inorder traversal", () => {
    const root = treeFrom([40, 20, 60, 10, 30, 50, 70]);
    expect(inorderTraversal(root)).toEqual([10, 20, 30, 40, 50, 60, 70]);
  });

  it("ignores duplicate values", () => {
    const root = treeFrom([8, 4, 12, 8, 4]);
    expect(inorderTraversal(root)).toEqual([4, 8, 12]);
  });

  it("finds a value and returns the comparison path", () => {
    const root = treeFrom([40, 20, 60, 10, 30, 50, 70]);
    expect(bstSearchPath(root, 50)).toEqual([40, 60, 50]);
  });

  it("returns the path to the final comparison when a value is absent", () => {
    const root = treeFrom([40, 20, 60]);
    expect(bstSearchPath(root, 25)).toEqual([40, 20]);
  });

  it("handles an empty tree", () => {
    expect(inorderTraversal(null)).toEqual([]);
    expect(bstSearchPath(null, 10)).toEqual([]);
  });
});

describe("graph traversal", () => {
  it("performs breadth-first traversal", () => {
    const steps = createGraphTraversal("BFS", "A");
    expect(steps.at(-1)?.visited).toEqual(["A", "B", "C", "D", "E", "F", "G"]);
  });

  it("performs depth-first traversal", () => {
    const steps = createGraphTraversal("DFS", "A");
    expect(steps.at(-1)?.visited).toEqual(["A", "B", "D", "E", "F", "C", "G"]);
  });

  it("supports a different starting node", () => {
    const steps = createGraphTraversal("BFS", "G");
    expect(steps.at(-1)?.visited[0]).toBe("G");
    expect(steps.at(-1)?.visited).toHaveLength(7);
  });

  it("rejects an unknown start node", () => {
    expect(() => createGraphTraversal("BFS", "Z")).toThrow("Unknown start node");
  });

  it("returns a final completion step with an empty frontier", () => {
    const final = createGraphTraversal("DFS").at(-1);
    expect(final?.frontier).toEqual([]);
    expect(final?.message).toContain("complete");
  });
});
