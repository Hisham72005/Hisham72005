import test from "node:test";
import assert from "node:assert/strict";
import {
  bubbleSort, selectionSort, insertionSort, mergeSort, quickSort,
  linearSearch, binarySearch, createSteps
} from "../src/algorithms.js";

const input = [8, 3, 7, 4, 9, 2, 6, 5, 1];
const expected = [...input].sort((a,b) => a-b);
const last = (generator) => { let result; do { result = generator.next(); } while (!result.done); return result.value; };

for (const [name, sort] of Object.entries({ bubbleSort, selectionSort, insertionSort, mergeSort, quickSort })) {
  test(`${name} sorts a mixed array`, () => {
    const finalFrame = last(sort(input));
    assert.deepEqual(finalFrame.array, expected);
    assert.equal(finalFrame.sorted.length, input.length);
  });
  test(`${name} handles duplicates and empty input`, () => {
    assert.deepEqual(last(sort([3, 1, 3, 2, 1])).array, [1,1,2,3,3]);
    assert.deepEqual(last(sort([])).array, []);
  });
}

test("linear search finds a target and reports a missing target", () => {
  assert.match(last(linearSearch(input, 7)).message, /Found 7/);
  assert.match(last(linearSearch(input, 99)).message, /not found/);
});

test("binary search finds values in unsorted input after sorting", () => {
  const result = last(binarySearch(input, 8));
  assert.match(result.message, /Found 8/);
  assert.deepEqual(result.array, expected);
});

test("factory rejects unknown algorithms", () => {
  assert.throws(() => createSteps("bogus", input), /Unknown algorithm/);
});
