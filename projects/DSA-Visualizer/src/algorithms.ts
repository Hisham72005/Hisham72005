export type SortAlgorithm = "bubble" | "selection" | "insertion" | "merge" | "quick";
export type SearchAlgorithm = "linear" | "binary";
export type AlgorithmMode = "sorting" | "searching";

export type Metrics = {
  comparisons: number;
  swaps: number;
  writes: number;
};

export type VisualStep = {
  values: number[];
  active: number[];
  comparing: number[];
  sorted: number[];
  pivot?: number;
  found?: number;
  message: string;
  metrics: Metrics;
};

const copy = (values: number[]) => [...values];

function snapshot(
  values: number[],
  message: string,
  metrics: Metrics,
  options: Partial<Pick<VisualStep, "active" | "comparing" | "sorted" | "pivot" | "found">> = {},
): VisualStep {
  return {
    values: copy(values),
    active: options.active ? [...options.active] : [],
    comparing: options.comparing ? [...options.comparing] : [],
    sorted: options.sorted ? [...options.sorted] : [],
    ...(options.pivot === undefined ? {} : { pivot: options.pivot }),
    ...(options.found === undefined ? {} : { found: options.found }),
    message,
    metrics: { ...metrics },
  };
}

function initialStep(values: number[], message: string): VisualStep {
  return snapshot(values, message, { comparisons: 0, swaps: 0, writes: 0 });
}

export function createSortSteps(input: number[], algorithm: SortAlgorithm): VisualStep[] {
  const values = copy(input);
  const steps: VisualStep[] = [initialStep(values, "Ready. Press Play to start the algorithm.")];
  const metrics: Metrics = { comparisons: 0, swaps: 0, writes: 0 };
  const sorted = new Set<number>();
  const n = values.length;

  if (n === 0) return steps;

  if (algorithm === "bubble") {
    for (let end = n - 1; end > 0; end--) {
      let changed = false;
      for (let index = 0; index < end; index++) {
        metrics.comparisons++;
        steps.push(snapshot(values, `Compare ${values[index]} and ${values[index + 1]}.`, metrics, {
          active: [index, index + 1],
          comparing: [index, index + 1],
          sorted: [...sorted],
        }));
        if (values[index] > values[index + 1]) {
          [values[index], values[index + 1]] = [values[index + 1], values[index]];
          metrics.swaps++;
          metrics.writes += 2;
          changed = true;
          steps.push(snapshot(values, `Swap the adjacent values: ${values[index]} and ${values[index + 1]}.`, metrics, {
            active: [index, index + 1],
            sorted: [...sorted],
          }));
        }
      }
      sorted.add(end);
      steps.push(snapshot(values, `Pass complete. Index ${end} is now in its final position.`, metrics, {
        active: [end],
        sorted: [...sorted],
      }));
      if (!changed) break;
    }
    sorted.add(0);
  }

  if (algorithm === "selection") {
    for (let start = 0; start < n; start++) {
      let minIndex = start;
      for (let index = start + 1; index < n; index++) {
        metrics.comparisons++;
        steps.push(snapshot(values, `Check whether ${values[index]} is smaller than the current minimum ${values[minIndex]}.`, metrics, {
          active: [start, index],
          comparing: [minIndex, index],
          sorted: [...sorted],
        }));
        if (values[index] < values[minIndex]) minIndex = index;
      }
      if (minIndex !== start) {
        [values[start], values[minIndex]] = [values[minIndex], values[start]];
        metrics.swaps++;
        metrics.writes += 2;
      }
      sorted.add(start);
      steps.push(snapshot(values, `Place the minimum value at index ${start}.`, metrics, {
        active: [start],
        sorted: [...sorted],
      }));
    }
  }

  if (algorithm === "insertion") {
    for (let index = 1; index < n; index++) {
      const key = values[index];
      let cursor = index - 1;
      steps.push(snapshot(values, `Take ${key} as the next value to insert into the sorted left side.`, metrics, {
        active: [index],
        sorted: Array.from({ length: index }, (_, i) => i),
      }));
      while (cursor >= 0) {
        metrics.comparisons++;
        steps.push(snapshot(values, `Compare key ${key} with ${values[cursor]}.`, metrics, {
          active: [cursor, cursor + 1],
          comparing: [cursor],
          sorted: Array.from({ length: index }, (_, i) => i),
        }));
        if (values[cursor] <= key) break;
        values[cursor + 1] = values[cursor];
        metrics.writes++;
        steps.push(snapshot(values, `Shift ${values[cursor]} one position to the right.`, metrics, {
          active: [cursor, cursor + 1],
          sorted: Array.from({ length: index }, (_, i) => i),
        }));
        cursor--;
      }
      values[cursor + 1] = key;
      metrics.writes++;
      steps.push(snapshot(values, `Insert ${key} at index ${cursor + 1}.`, metrics, {
        active: [cursor + 1],
        sorted: Array.from({ length: index + 1 }, (_, i) => i),
      }));
    }
    for (let index = 0; index < n; index++) sorted.add(index);
  }

  if (algorithm === "merge") {
    const merge = (left: number, middle: number, right: number) => {
      const leftValues = values.slice(left, middle + 1);
      const rightValues = values.slice(middle + 1, right + 1);
      let i = 0;
      let j = 0;
      let k = left;

      while (i < leftValues.length && j < rightValues.length) {
        metrics.comparisons++;
        const leftIndex = left + i;
        const rightIndex = middle + 1 + j;
        if (leftValues[i] <= rightValues[j]) {
          values[k] = leftValues[i++];
        } else {
          values[k] = rightValues[j++];
        }
        metrics.writes++;
        steps.push(snapshot(values, `Merge the smaller front value into position ${k}.`, metrics, {
          active: [k],
          comparing: [leftIndex, rightIndex],
        }));
        k++;
      }

      while (i < leftValues.length) {
        values[k] = leftValues[i++];
        metrics.writes++;
        steps.push(snapshot(values, `Copy the remaining left-side value into position ${k}.`, metrics, { active: [k] }));
        k++;
      }
      while (j < rightValues.length) {
        values[k] = rightValues[j++];
        metrics.writes++;
        steps.push(snapshot(values, `Copy the remaining right-side value into position ${k}.`, metrics, { active: [k] }));
        k++;
      }
      steps.push(snapshot(values, `The range ${left}–${right} is merged.`, metrics, {
        active: Array.from({ length: right - left + 1 }, (_, i) => left + i),
      }));
    };

    const divide = (left: number, right: number) => {
      if (left >= right) return;
      const middle = Math.floor((left + right) / 2);
      steps.push(snapshot(values, `Divide the range ${left}–${right} into two halves.`, metrics, {
        active: Array.from({ length: right - left + 1 }, (_, i) => left + i),
      }));
      divide(left, middle);
      divide(middle + 1, right);
      merge(left, middle, right);
    };
    divide(0, n - 1);
    for (let index = 0; index < n; index++) sorted.add(index);
  }

  if (algorithm === "quick") {
    const partition = (low: number, high: number): number => {
      const pivotValue = values[high];
      let boundary = low;
      steps.push(snapshot(values, `Choose ${pivotValue} at index ${high} as the pivot.`, metrics, {
        active: [high],
        pivot: high,
      }));
      for (let index = low; index < high; index++) {
        metrics.comparisons++;
        steps.push(snapshot(values, `Compare ${values[index]} with pivot ${pivotValue}.`, metrics, {
          active: [index, high],
          comparing: [index, high],
          pivot: high,
        }));
        if (values[index] <= pivotValue) {
          if (boundary !== index) {
            [values[boundary], values[index]] = [values[index], values[boundary]];
            metrics.swaps++;
            metrics.writes += 2;
          }
          steps.push(snapshot(values, `Move a value less than or equal to the pivot into the left partition.`, metrics, {
            active: [boundary, index],
            pivot: high,
          }));
          boundary++;
        }
      }
      if (boundary !== high) {
        [values[boundary], values[high]] = [values[high], values[boundary]];
        metrics.swaps++;
        metrics.writes += 2;
      }
      sorted.add(boundary);
      steps.push(snapshot(values, `Pivot ${pivotValue} is fixed at index ${boundary}.`, metrics, {
        active: [boundary],
        sorted: [...sorted],
        pivot: boundary,
      }));
      return boundary;
    };

    const sort = (low: number, high: number) => {
      if (low >= high) {
        if (low === high) sorted.add(low);
        return;
      }
      const pivot = partition(low, high);
      sort(low, pivot - 1);
      sort(pivot + 1, high);
    };
    sort(0, n - 1);
    for (let index = 0; index < n; index++) sorted.add(index);
  }

  steps.push(snapshot(values, "Complete. The array is sorted in ascending order.", metrics, {
    sorted: Array.from({ length: n }, (_, i) => i),
  }));
  return steps;
}

export function createSearchSteps(input: number[], algorithm: SearchAlgorithm, target: number): VisualStep[] {
  const values = algorithm === "binary" ? copy(input).sort((a, b) => a - b) : copy(input);
  const steps: VisualStep[] = [
    initialStep(values, algorithm === "binary"
      ? "Binary search starts with a sorted copy of the array."
      : "Linear search checks each value from left to right."),
  ];
  const metrics: Metrics = { comparisons: 0, swaps: 0, writes: 0 };

  if (algorithm === "linear") {
    for (let index = 0; index < values.length; index++) {
      metrics.comparisons++;
      steps.push(snapshot(values, `Compare target ${target} with ${values[index]} at index ${index}.`, metrics, {
        active: [index],
        comparing: [index],
      }));
      if (values[index] === target) {
        steps.push(snapshot(values, `Found ${target} at index ${index}.`, metrics, {
          active: [index],
          found: index,
        }));
        return steps;
      }
    }
  } else {
    let low = 0;
    let high = values.length - 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      metrics.comparisons++;
      steps.push(snapshot(values, `Check the middle value ${values[middle]} at index ${middle}.`, metrics, {
        active: [middle],
        comparing: [middle],
      }));
      if (values[middle] === target) {
        steps.push(snapshot(values, `Found ${target} at index ${middle}.`, metrics, {
          active: [middle],
          found: middle,
        }));
        return steps;
      }
      if (values[middle] < target) {
        low = middle + 1;
        steps.push(snapshot(values, `Target is larger. Discard the left half; search indices ${low}–${high}.`, metrics, {
          active: high >= low ? [low, high] : [],
        }));
      } else {
        high = middle - 1;
        steps.push(snapshot(values, `Target is smaller. Discard the right half; search indices ${low}–${high}.`, metrics, {
          active: high >= low ? [low, high] : [],
        }));
      }
    }
  }

  steps.push(snapshot(values, `Target ${target} was not found in this array.`, metrics));
  return steps;
}
