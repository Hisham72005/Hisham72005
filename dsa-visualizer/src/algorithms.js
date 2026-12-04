export const ALGORITHMS = {
  bubble: { title: "Bubble sort", description: "Compare adjacent values and swap out-of-order pairs. Each pass moves the largest remaining value to the end.", best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
  selection: { title: "Selection sort", description: "Find the smallest value in the unsorted suffix and place it at the next sorted position.", best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
  insertion: { title: "Insertion sort", description: "Grow a sorted prefix by shifting larger values right and inserting the current value into its correct position.", best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
  merge: { title: "Merge sort", description: "Divide the array into halves, recursively sort each half, then merge the sorted halves.", best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
  quick: { title: "Quick sort", description: "Partition around a pivot so smaller values move left and larger values move right, then sort each partition.", best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)" },
  linear: { title: "Linear search", description: "Inspect values from left to right until the target is found or the array ends.", best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)" },
  binary: { title: "Binary search", description: "On sorted input, repeatedly halve the search interval by comparing the middle value with the target.", best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)" }
};

const frame = (array, active = [], sorted = [], message = "") => ({ array: [...array], active, sorted, message });

export function* bubbleSort(input) {
  const a = [...input], done = [];
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      yield frame(a, [j, j + 1], done, `Compare ${a[j]} and ${a[j + 1]}.`);
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
        yield frame(a, [j, j + 1], done, "Swap the pair.");
      }
    }
    done.push(end);
    if (!swapped) break;
  }
  yield frame(a, [], a.map((_, i) => i), "Array sorted.");
}

export function* selectionSort(input) {
  const a = [...input], done = [];
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      yield frame(a, [min, j], done, `Compare current minimum ${a[min]} with ${a[j]}.`);
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      yield frame(a, [i, min], done, "Place the smallest remaining value.");
    }
    done.push(i);
  }
  yield frame(a, [], a.map((_, i) => i), "Array sorted.");
}

export function* insertionSort(input) {
  const a = [...input];
  for (let i = 1; i < a.length; i++) {
    const key = a[i]; let j = i - 1;
    while (j >= 0 && a[j] > key) {
      yield frame(a, [j, j + 1], [], `Shift ${a[j]} one position to the right.`);
      a[j + 1] = a[j]; j--;
      yield frame(a, [j + 1], [], "Shift completed.");
    }
    a[j + 1] = key;
    yield frame(a, [j + 1], [], `Insert ${key} into the sorted prefix.`);
  }
  yield frame(a, [], a.map((_, i) => i), "Array sorted.");
}

export function* mergeSort(input) {
  const a = [...input];
  function* sort(lo, hi) {
    if (hi - lo <= 1) return;
    const mid = Math.floor((lo + hi) / 2);
    yield* sort(lo, mid); yield* sort(mid, hi);
    const left = a.slice(lo, mid), right = a.slice(mid, hi);
    let i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) {
      yield frame(a, [lo + i, mid + j], [], "Compare the front values of both sorted halves.");
      a[k++] = left[i] <= right[j] ? left[i++] : right[j++];
      yield frame(a, [k - 1], [], "Write the smaller value into the merged range.");
    }
    while (i < left.length) { a[k++] = left[i++]; yield frame(a, [k - 1], [], "Copy remaining left value."); }
    while (j < right.length) { a[k++] = right[j++]; yield frame(a, [k - 1], [], "Copy remaining right value."); }
  }
  yield* sort(0, a.length);
  yield frame(a, [], a.map((_, i) => i), "Array sorted.");
}

export function* quickSort(input) {
  const a = [...input];
  function* partition(lo, hi) {
    const pivot = a[hi]; let i = lo;
    for (let j = lo; j < hi; j++) {
      yield frame(a, [j, hi], [], `Compare ${a[j]} with pivot ${pivot}.`);
      if (a[j] < pivot) {
        [a[i], a[j]] = [a[j], a[i]];
        yield frame(a, [i, j], [], "Move a smaller value to the left partition.");
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    yield frame(a, [i, hi], [], "Place the pivot in its final position.");
    return i;
  }
  function* sort(lo, hi) {
    if (lo >= hi) return;
    const pivotIndex = yield* partition(lo, hi);
    yield* sort(lo, pivotIndex - 1); yield* sort(pivotIndex + 1, hi);
  }
  yield* sort(0, a.length - 1);
  yield frame(a, [], a.map((_, i) => i), "Array sorted.");
}

export function* linearSearch(input, target) {
  for (let i = 0; i < input.length; i++) {
    yield frame(input, [i], [], `Check index ${i}: ${input[i]}.`);
    if (input[i] === target) { yield frame(input, [i], [i], `Found ${target} at index ${i}.`); return; }
  }
  yield frame(input, [], [], `${target} was not found.`);
}

export function* binarySearch(input, target) {
  const a = [...input].sort((x, y) => x - y);
  let lo = 0, hi = a.length - 1;
  yield frame(a, [], [], "Binary search sorts the input first.");
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    yield frame(a, [mid], [], `Check middle index ${mid}: ${a[mid]}.`);
    if (a[mid] === target) { yield frame(a, [mid], [mid], `Found ${target} at index ${mid} in the sorted array.`); return; }
    if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  yield frame(a, [], [], `${target} was not found.`);
}

export function createSteps(name, array, target = 42) {
  switch (name) {
    case "bubble": return bubbleSort(array);
    case "selection": return selectionSort(array);
    case "insertion": return insertionSort(array);
    case "merge": return mergeSort(array);
    case "quick": return quickSort(array);
    case "linear": return linearSearch(array, target);
    case "binary": return binarySearch(array, target);
    default: throw new Error(`Unknown algorithm: ${name}`);
  }
}
