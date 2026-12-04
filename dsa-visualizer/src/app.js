import { ALGORITHMS, createSteps } from "./algorithms.js";

const $ = (id) => document.getElementById(id);
const algorithm = $("algorithm"), bars = $("bars"), size = $("size"), speed = $("speed");
let original = [], steps = null, timer = null, operations = 0, current = null;

function makeArray(length = Number(size.value)) {
  return Array.from({ length }, () => Math.floor(Math.random() * 95) + 5);
}
function stop() { if (timer) clearInterval(timer); timer = null; $("play").textContent = "▶ Play"; }
function draw(state) {
  current = state;
  bars.replaceChildren();
  const max = Math.max(...state.array, 1);
  state.array.forEach((value, index) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    if (state.sorted.includes(index)) bar.classList.add("sorted");
    if (state.active.includes(index)) bar.classList.add("active");
    if (state.message.includes("Found") && state.sorted.includes(index)) bar.classList.add("found");
    bar.style.height = `${(value / max) * 88 + 5}%`;
    bar.title = `Index ${index}: ${value}`;
    if (state.array.length <= 32) {
      const label = document.createElement("small"); label.textContent = value; bar.append(label);
    }
    bars.append(bar);
  });
  $("chart-caption").textContent = `${state.array.length} values · ${state.sorted.length ? "complete" : "in progress"}`;
  $("status").textContent = state.message || "Ready.";
  $("counter").textContent = `${operations} operations`;
}
function updateInfo() {
  const info = ALGORITHMS[algorithm.value];
  $("algo-title").textContent = info.title;
  $("algo-description").textContent = info.description;
  for (const key of ["best", "average", "worst", "space"]) $(key).textContent = info[key];
  $("search").disabled = !algorithm.value.match(/^(linear|binary)$/);
  $("target").disabled = $("search").disabled;
}
function reset() {
  stop(); operations = 0;
  const data = algorithm.value === "binary" ? [...original].sort((a,b)=>a-b) : [...original];
  steps = createSteps(algorithm.value, data, Number($("target").value));
  draw({ array: data, active: [], sorted: [], message: "Ready. Press Play or Step to begin." });
}
function next() {
  if (!steps) reset();
  const result = steps.next();
  if (result.done) { stop(); $("status").textContent = current?.message || "Complete."; return false; }
  operations++; draw(result.value);
  if (result.value.message.includes("Found") || result.value.message.includes("not found") || result.value.message === "Array sorted.") stop();
  return true;
}
function play() {
  if (timer) { stop(); return; }
  if (!steps || (current?.sorted.length && current.sorted.length === current.array.length)) reset();
  $("play").textContent = "Ⅱ Pause";
  timer = setInterval(() => { if (!next()) stop(); }, Math.max(80, 900 - Number(speed.value) * 80));
}
function randomize() {
  stop(); original = makeArray(); $("size-value").textContent = size.value;
  if (algorithm.value === "binary") original.sort((a,b)=>a-b);
  reset();
}
algorithm.addEventListener("change", () => { updateInfo(); reset(); });
size.addEventListener("input", () => { $("size-value").textContent = size.value; });
size.addEventListener("change", randomize);
speed.addEventListener("input", () => { $("speed-value").textContent = speed.value; if (timer) { stop(); play(); } });
$("randomize").addEventListener("click", randomize);
$("play").addEventListener("click", play);
$("step").addEventListener("click", () => { stop(); next(); });
$("reset").addEventListener("click", reset);
$("search").addEventListener("click", () => {
  const target = Number($("target").value);
  if (!Number.isInteger(target) || target < 1 || target > 100) {
    $("search-result").textContent = "Enter a whole number between 1 and 100.";
    $("search-result").className = "search-result error"; return;
  }
  stop(); reset(); steps = createSteps(algorithm.value, original, target); operations = 0;
  $("search-result").textContent = "Search started. Use Play or Step to inspect comparisons.";
  $("search-result").className = "search-result";
  if (algorithm.value === "linear" || algorithm.value === "binary") play();
});
$("target").addEventListener("change", () => { if (algorithm.value === "linear" || algorithm.value === "binary") reset(); });
original = makeArray(); updateInfo(); reset();
