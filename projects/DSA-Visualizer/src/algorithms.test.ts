import { describe, expect, it } from "vitest";
import { createSearchSteps, createSortSteps, type SortAlgorithm } from "./algorithms";

const sortAlgorithms: SortAlgorithm[] = ["bubble", "selection", "insertion", "merge", "quick"];

describe("sorting visualizers", () => {
  it.each(sortAlgorithms)("sorts with %s", (algorithm) => {
    const input = [8, 3, 5, 3, 1, 9, 2];
    const steps = createSortSteps(input, algorithm);
    const final = steps.at(-1)!;

    expect(final.values).toEqual([1, 2, 3, 3, 5, 8, 9]);
    expect(final.sorted).toHaveLength(input.length);
    expect(final.metrics.comparisons).toBeGreaterThan(0);
    expect(final.values.slice().sort((a, b) => a - b)).toEqual(input.slice().sort((a, b) => a - b));
  });

  it.each(sortAlgorithms)("handles an empty array with %s", (algorithm) => {
    expect(createSortSteps([], algorithm)).toHaveLength(1);
  });

  it.each(sortAlgorithms)("handles a single value with %s", (algorithm) => {
    const final = createSortSteps([42], algorithm).at(-1)!;
    expect(final.values).toEqual([42]);
    expect(final.sorted).toEqual([0]);
  });

  it.each(sortAlgorithms)("handles already sorted values with %s", (algorithm) => {
    const final = createSortSteps([1, 2, 3, 4], algorithm).at(-1)!;
    expect(final.values).toEqual([1, 2, 3, 4]);
  });

  it("does not mutate the caller's array", () => {
    const input = [4, 1, 3];
    createSortSteps(input, "merge");
    expect(input).toEqual([4, 1, 3]);
  });
});

describe("search visualizers", () => {
  it("finds a value with linear search", () => {
    const final = createSearchSteps([7, 2, 9, 4], "linear", 9).at(-1)!;
    expect(final.found).toBe(2);
    expect(final.metrics.comparisons).toBe(3);
  });

  it("finds a value with binary search on a sorted copy", () => {
    const steps = createSearchSteps([9, 2, 7, 4, 1], "binary", 7);
    expect(steps.at(-1)!.found).toBe(3);
    expect(steps[0].values).toEqual([1, 2, 4, 7, 9]);
  });

  it("reports a missing value", () => {
    const steps = createSearchSteps([1, 3, 5, 7], "binary", 8);
    expect(steps.at(-1)!.found).toBeUndefined();
    expect(steps.at(-1)!.message).toContain("was not found");
  });

  it("handles an empty search array", () => {
    expect(createSearchSteps([], "linear", 10).at(-1)!.message).toContain("was not found");
  });
});