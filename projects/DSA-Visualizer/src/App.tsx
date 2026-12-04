import { useEffect, useMemo, useState } from "react";
import DataStructures from "./DataStructures";
import {
  createSearchSteps,
  createSortSteps,
  type AlgorithmMode,
  type SearchAlgorithm,
  type SortAlgorithm,
  type VisualStep,
} from "./algorithms";

const SORT_OPTIONS: { id: SortAlgorithm; name: string; best: string; average: string; worst: string; space: string; stable: string; note: string }[] = [
  { id: "bubble", name: "Bubble Sort", best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: "Yes", note: "Repeatedly compares adjacent values and swaps them when they are out of order. Each pass moves the largest remaining value to the end." },
  { id: "selection", name: "Selection Sort", best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: "No", note: "Selects the smallest value from the unsorted region and places it at the next sorted position. It performs at most n − 1 swaps." },
  { id: "insertion", name: "Insertion Sort", best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: "Yes", note: "Builds a sorted prefix one value at a time by shifting larger values right and inserting the current key into its correct position." },
  { id: "merge", name: "Merge Sort", best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)", stable: "Yes", note: "Divides the array into smaller halves, recursively sorts them, then merges the sorted halves. Predictable O(n log n) time." },
  { id: "quick", name: "Quick Sort", best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)*", stable: "No", note: "Partitions values around a pivot, then recursively sorts the left and right partitions. Pivot choice affects performance." },
];

const SEARCH_OPTIONS: { id: SearchAlgorithm; name: string; best: string; average: string; worst: string; space: string; note: string }[] = [
  { id: "linear", name: "Linear Search", best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)", note: "Checks each element in order. It works on both sorted and unsorted arrays." },
  { id: "binary", name: "Binary Search", best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)", note: "Repeatedly halves the search interval. This visualizer sorts a copy first; the displayed comparisons exclude that preprocessing cost." },
];

const ALGORITHM_PSEUDOCODE: Record<SortAlgorithm | SearchAlgorithm, string[]> = {
  bubble: ["for end from n − 1 down to 1:", "  for i from 0 to end − 1:", "    compare values[i] and values[i + 1]", "    if left value > right value: swap", "  mark end position sorted", "array is sorted"],
  selection: ["for start from 0 to n − 1:", "  minIndex ← start", "  compare each remaining value", "  update minIndex when a smaller value appears", "  swap values[start] and values[minIndex]", "array is sorted"],
  insertion: ["for i from 1 to n − 1:", "  key ← values[i]", "  while previous value > key:", "    shift previous value right", "  insert key into the gap", "array is sorted"],
  merge: ["mergeSort(left, right):", "  divide range into two halves", "  recursively sort both halves", "  compare front values and write smaller", "  copy remaining values", "return merged range"],
  quick: ["quickSort(low, high):", "  choose pivot", "  compare each value with pivot", "  move smaller values to left partition", "  place pivot in final position", "recurse on both partitions"],
  linear: ["for each value from left to right:", "  compare value with target", "  if equal: return found index", "return not found"],
  binary: ["while low ≤ high:", "  middle ← floor((low + high) / 2)", "  compare middle value with target", "  discard the half that cannot contain target", "return not found"],
};

function getActiveCodeLine(mode: AlgorithmMode, algorithm: SortAlgorithm | SearchAlgorithm, message: string | undefined): number {
  if (!message) return -1;
  if (message.startsWith("Complete.")) return mode === "sorting" ? 5 : 3;
  if (algorithm === "bubble") {
    if (message.startsWith("Compare")) return 2;
    if (message.startsWith("Swap")) return 3;
    if (message.startsWith("Pass complete")) return 4;
  }
  if (algorithm === "selection") {
    if (message.startsWith("Check whether")) return 2;
    if (message.startsWith("Place the minimum")) return 4;
  }
  if (algorithm === "insertion") {
    if (message.startsWith("Take ")) return 1;
    if (message.startsWith("Compare key")) return 2;
    if (message.startsWith("Shift ")) return 3;
    if (message.startsWith("Insert ")) return 4;
  }
  if (algorithm === "merge") {
    if (message.startsWith("Divide")) return 1;
    if (message.startsWith("Merge ")) return 3;
    if (message.startsWith("Copy ")) return 4;
    if (message.startsWith("The range")) return 5;
  }
  if (algorithm === "quick") {
    if (message.startsWith("Choose ")) return 1;
    if (message.startsWith("Compare ")) return 2;
    if (message.startsWith("Move ")) return 3;
    if (message.startsWith("Pivot ")) return 4;
  }
  if (algorithm === "linear") {
    if (message.startsWith("Compare target")) return 1;
    if (message.startsWith("Found ")) return 2;
    if (message.startsWith("Target ")) return 3;
  }
  if (algorithm === "binary") {
    if (message.startsWith("Check the middle")) return 2;
    if (message.startsWith("Target is")) return 3;
    if (message.startsWith("Found ")) return 3;
    if (message.startsWith("Target ")) return 4;
  }
  return -1;
}

const makeArray = (size: number) =>
  Array.from({ length: size }, () => Math.floor(Math.random() * 91) + 8);

const initialArray = makeArray(24);

export default function App() {
  const [mode, setMode] = useState<AlgorithmMode>("sorting");
  const [sortAlgorithm, setSortAlgorithm] = useState<SortAlgorithm>("merge");
  const [searchAlgorithm, setSearchAlgorithm] = useState<SearchAlgorithm>("binary");
  const [values, setValues] = useState<number[]>(initialArray);
  const [size, setSize] = useState(24);
  const [target, setTarget] = useState(42);
  const [steps, setSteps] = useState<VisualStep[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [speed, setSpeed] = useState(55);
  const [isPlaying, setIsPlaying] = useState(false);

  const selectedSort = SORT_OPTIONS.find((item) => item.id === sortAlgorithm)!;
  const selectedSearch = SEARCH_OPTIONS.find((item) => item.id === searchAlgorithm)!;
  const selected = mode === "sorting" ? selectedSort : selectedSearch;
  const currentStep = steps[stepIndex];
  const displayValues = currentStep?.values ?? values;
  const metrics = currentStep?.metrics ?? { comparisons: 0, swaps: 0, writes: 0 };
  const progress = steps.length > 1 ? (stepIndex / (steps.length - 1)) * 100 : 0;
  const isComplete = steps.length > 0 && stepIndex === steps.length - 1;
  const maxValue = Math.max(...displayValues, 1);
  const activeCodeLine = getActiveCodeLine(mode, mode === "sorting" ? sortAlgorithm : searchAlgorithm, currentStep?.message);

  const barStates = useMemo(() => {
    const active = new Set(currentStep?.active ?? []);
    const comparing = new Set(currentStep?.comparing ?? []);
    const sorted = new Set(currentStep?.sorted ?? []);
    return displayValues.map((value, index) => ({
      value,
      index,
      height: Math.max(8, (value / maxValue) * 100),
      state: currentStep?.found === index
        ? "found"
        : currentStep?.pivot === index
          ? "pivot"
          : comparing.has(index)
            ? "comparing"
            : active.has(index)
              ? "active"
              : sorted.has(index)
                ? "sorted"
                : "default",
    }));
  }, [currentStep, displayValues, maxValue]);

  useEffect(() => {
    if (!isPlaying) return;
    const delay = Math.round(1050 - speed * 9);
    const timer = window.setTimeout(() => {
      const next = stepIndex + 1;
      if (next >= steps.length) {
        setIsPlaying(false);
        return;
      }
      setStepIndex(next);
      if (next === steps.length - 1) setIsPlaying(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [isPlaying, speed, steps.length, stepIndex]);

  function generateArray() {
    setIsPlaying(false);
    const next = makeArray(size);
    setValues(next);
    setSteps([]);
    setStepIndex(0);
  }

  function runAlgorithm() {
    setIsPlaying(false);
    const nextSteps = mode === "sorting"
      ? createSortSteps(values, sortAlgorithm)
      : createSearchSteps(values, searchAlgorithm, target);
    setSteps(nextSteps);
    setStepIndex(0);
    if (nextSteps.length > 1) setIsPlaying(true);
  }

  function reset() {
    setIsPlaying(false);
    setStepIndex(0);
  }

  function stepForward() {
    setIsPlaying(false);
    setStepIndex((current) => Math.min(current + 1, Math.max(steps.length - 1, 0)));
  }

  function stepBackward() {
    setIsPlaying(false);
    setStepIndex((current) => Math.max(0, current - 1));
  }

  function changeMode(nextMode: AlgorithmMode) {
    setIsPlaying(false);
    setMode(nextMode);
    setSteps([]);
    setStepIndex(0);
  }

  function changeAlgorithm(value: string) {
    setIsPlaying(false);
    if (mode === "sorting") setSortAlgorithm(value as SortAlgorithm);
    else setSearchAlgorithm(value as SearchAlgorithm);
    setSteps([]);
    setStepIndex(0);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="AlgoLab home">
          <span className="brand-icon">A<span>.</span></span>
          <span className="brand-name">algo<span>lab</span></span>
        </a>
        <nav className="top-links" aria-label="Main navigation">
          <a className="nav-active" href="#visualizer">Visualizer</a>
          <a href="#data-structures">Data structures</a>
          <a href="#complexity">Complexity</a>
          <a href="#about">About</a>
        </nav>
        <a className="github-link" href="https://github.com/Hisham72005/Hisham72005/tree/main/projects/DSA-Visualizer" target="_blank" rel="noreferrer">
          <span>↗</span> Source code
        </a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> INTERACTIVE COMPUTER SCIENCE LAB</div>
            <h1>See how algorithms<br /><em>think.</em></h1>
            <p>Explore the logic behind classic algorithms. Step through every comparison, watch values move, and understand the trade-offs behind the code.</p>
            <div className="hero-tags"><span>01 / SORTING</span><span>02 / SEARCHING</span><span>03 / DATA STRUCTURES</span><span>04 / COMPLEXITY</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-core">A<span>.</span></div>
            <div className="art-label label-top">O(n log n)</div>
            <div className="art-label label-bottom">THINK IN STEPS</div>
            <div className="art-spark spark-one">✳</div><div className="art-spark spark-two">＋</div>
          </div>
        </section>

        <section className="workspace" id="visualizer">
          <div className="section-heading">
            <div><div className="eyebrow">THE PLAYGROUND</div><h2>Algorithm visualizer</h2></div>
            <div className="live-indicator"><span /> LIVE SIMULATION</div>
          </div>

          <div className="workspace-grid">
            <aside className="control-panel">
              <div className="panel-kicker">CONFIGURATION <span>01</span></div>
              <div className="field-label">ALGORITHM TYPE</div>
              <div className="mode-switch">
                <button className={mode === "sorting" ? "mode-button selected" : "mode-button"} onClick={() => changeMode("sorting")}>↕ Sorting</button>
                <button className={mode === "searching" ? "mode-button selected" : "mode-button"} onClick={() => changeMode("searching")}>⌕ Searching</button>
              </div>

              <label className="field-label" htmlFor="algorithm-select">SELECT ALGORITHM</label>
              <select id="algorithm-select" className="select-control" value={mode === "sorting" ? sortAlgorithm : searchAlgorithm} onChange={(event) => changeAlgorithm(event.target.value)}>
                {(mode === "sorting" ? SORT_OPTIONS : SEARCH_OPTIONS).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>

              <div className="control-divider" />
              <div className="field-row"><label className="field-label" htmlFor="array-size">ARRAY SIZE</label><span className="field-value">{size} ITEMS</span></div>
              <input id="array-size" className="range-control" type="range" min="8" max="48" value={size} onChange={(event) => { setSize(Number(event.target.value)); setSteps([]); setIsPlaying(false); }} />
              <div className="range-labels"><span>8</span><span>48</span></div>

              {mode === "searching" && (
                <>
                  <label className="field-label" htmlFor="target-value">TARGET VALUE</label>
                  <input id="target-value" className="number-control" type="number" min="1" max="100" value={target} onChange={(event) => setTarget(Number(event.target.value))} />
                </>
              )}

              <button className="generate-button" onClick={generateArray}>⟳ &nbsp; Generate new array</button>
              <div className="control-note"><span>i</span><p>{mode === "searching" && searchAlgorithm === "binary" ? "Binary search automatically sorts a copy before searching." : "Generate a fresh random dataset whenever you want to experiment."}</p></div>
            </aside>

            <section className="visual-panel" aria-label="Algorithm animation">
              <div className="visual-topline">
                <div><span className="visual-label">CURRENT ALGORITHM</span><h3>{selected.name}</h3></div>
                <div className={isComplete ? "run-status complete" : isPlaying ? "run-status running" : "run-status"}><span />{isComplete ? "COMPLETED" : isPlaying ? "RUNNING" : steps.length ? "PAUSED" : "READY"}</div>
              </div>

              <div className="chart-area">
                <div className="chart-guides"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
                <div className="bar-chart" role="img" aria-label={`Array visualization with ${displayValues.length} values`}>
                  {barStates.map((bar) => (
                    <div className="bar-column" key={bar.index}>
                      <div className={`bar ${bar.state}`} style={{ height: `${bar.height}%` }} title={`Index ${bar.index}: ${bar.value}`}>
                        {size <= 24 && <span className="bar-value">{bar.value}</span>}
                      </div>
                      {size <= 24 && <span className="bar-index">{bar.index}</span>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="legend">
                <span><i className="legend-dot default-dot" /> Unsorted</span>
                <span><i className="legend-dot active-dot" /> Active</span>
                <span><i className="legend-dot compare-dot" /> Comparing</span>
                <span><i className="legend-dot sorted-dot" /> Sorted</span>
                {mode === "searching" && <span><i className="legend-dot found-dot" /> Found</span>}
                {mode === "sorting" && sortAlgorithm === "quick" && <span><i className="legend-dot pivot-dot" /> Pivot</span>}
              </div>

              <div className="progress-row"><span>EXECUTION PROGRESS</span><span>{steps.length ? `${stepIndex + 1} / ${steps.length} STEPS` : "NOT STARTED"}</span></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>

              <div className="playback">
                <div className="playback-buttons">
                  <button className="icon-button" title="Reset" aria-label="Reset" onClick={reset} disabled={!steps.length}>↺</button>
                  <button className="icon-button" title="Previous step" aria-label="Previous step" onClick={stepBackward} disabled={!steps.length || stepIndex === 0}>‹</button>
                  <button className="play-button" onClick={() => { if (!steps.length) runAlgorithm(); else if (isComplete) { setStepIndex(0); setIsPlaying(true); } else setIsPlaying(!isPlaying); }}>
                    {isPlaying ? "Ⅱ" : isComplete ? "↻" : "▶"} <span>{isPlaying ? "Pause" : isComplete ? "Replay" : steps.length ? "Resume" : "Run algorithm"}</span>
                  </button>
                  <button className="icon-button" title="Next step" aria-label="Next step" onClick={stepForward} disabled={!steps.length || isComplete}>›</button>
                </div>
                <div className="speed-control"><label htmlFor="speed">SPEED</label><input id="speed" type="range" min="10" max="100" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} /><span>{speed}%</span></div>
              </div>
            </section>
          </div>

          <div className="insight-grid">
            <article className="insight-card step-card">
              <div className="insight-heading"><span className="insight-icon">⌁</span><span>STEP EXPLANATION</span><span className="step-count">{steps.length ? `STEP ${stepIndex + 1}` : "WAITING"}</span></div>
              <p>{currentStep?.message ?? "Choose an algorithm and press Run algorithm to see how it works, one operation at a time."}</p>
            </article>
            <article className="insight-card metrics-card">
              <div className="insight-heading"><span className="insight-icon">◫</span><span>OPERATION COUNTERS</span></div>
              <div className="metric-values">
                <div><strong>{metrics.comparisons.toLocaleString()}</strong><span>Comparisons</span></div>
                <div><strong>{metrics.swaps.toLocaleString()}</strong><span>Swaps</span></div>
                <div><strong>{metrics.writes.toLocaleString()}</strong><span>Writes</span></div>
              </div>
            </article>
          </div>

          <section className="algorithm-code-panel" aria-label="Synchronized algorithm pseudocode">
            <div className="algorithm-code-heading">
              <div><span>CODE WALKTHROUGH</span><strong>{selected.name}</strong></div>
              <span>LIVE STEP HIGHLIGHT</span>
            </div>
            <ol>
              {ALGORITHM_PSEUDOCODE[mode === "sorting" ? sortAlgorithm : searchAlgorithm].map((line, index) => (
                <li key={`${mode}-${selected.name}-${index}`} className={activeCodeLine === index ? "active" : ""}><code>{line}</code></li>
              ))}
            </ol>
          </section>
        </section>

        <DataStructures />

        <section className="complexity-section" id="complexity">
          <div className="section-heading">
            <div><div className="eyebrow">UNDER THE HOOD</div><h2>Know the complexity</h2></div>
            <span className="complexity-caption">BIG-O NOTATION</span>
          </div>
          <p className="section-intro">{selected.note}</p>
          <div className="complexity-table">
            <div className="complexity-head"><span>ALGORITHM</span><span>BEST</span><span>AVERAGE</span><span>WORST</span><span>SPACE</span></div>
            <div className="complexity-row">
              <strong>{selected.name}</strong><span>{selected.best}</span><span>{selected.average}</span><span className="worst-case">{selected.worst}</span><span>{selected.space}</span>
            </div>
          </div>
          {mode === "sorting" && <div className="complexity-foot">Stability: <strong>{selectedSort.stable}</strong><span> · </span> {sortAlgorithm === "quick" ? "* Average recursion stack; worst-case O(n)." : "Space complexity is auxiliary space."}</div>}
          {mode === "searching" && <div className="complexity-foot">Input requirement: <strong>{searchAlgorithm === "binary" ? "Sorted array" : "Any array"}</strong><span> · </span>{searchAlgorithm === "binary" ? "The visualizer sorts a copy before the search begins." : "No preprocessing is needed."}</div>}
        </section>

        <section className="learning-section" id="about">
          <div><div className="eyebrow">LEARN BY DOING</div><h2>From code to intuition.</h2><p>Algorithms are easier to understand when you can see their decisions. Change the input, compare strategies, and pay attention to how the operation counts grow.</p></div>
          <div className="learning-points">
            <div><span>01</span><p><strong>Experiment</strong>Try different inputs and array sizes.</p></div>
            <div><span>02</span><p><strong>Observe</strong>Follow comparisons, swaps, and writes.</p></div>
            <div><span>03</span><p><strong>Analyze</strong>Connect real operations to Big-O complexity.</p></div>
          </div>
        </section>
      </main>

      <footer className="footer"><a className="brand footer-brand" href="#top"><span className="brand-icon">A<span>.</span></span><span className="brand-name">algo<span>lab</span></span></a><span>BUILT FOR CURIOSITY · CSE PORTFOLIO PROJECT</span><a href="https://github.com/Hisham72005" target="_blank" rel="noreferrer">Hisham72005 ↗</a></footer>
    </div>
  );
}