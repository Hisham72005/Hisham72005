import { useEffect, useState } from "react";
import {
  bstSearchPath,
  createGraphTraversal,
  GRAPH_EDGES,
  GRAPH_NODES,
  GRAPH_POSITIONS,
  inorderTraversal,
  insertBst,
  type GraphStep,
  type TraversalMethod,
  type TreeNode,
} from "./dataStructures";
import "./data-structures.css";

type StructureMode = "stack" | "queue" | "linked-list" | "bst" | "graph";

const MODES: { id: StructureMode; label: string; symbol: string }[] = [
  { id: "stack", label: "Stack", symbol: "▤" },
  { id: "queue", label: "Queue", symbol: "⇥" },
  { id: "linked-list", label: "Linked List", symbol: "↗" },
  { id: "bst", label: "BST", symbol: "⑂" },
  { id: "graph", label: "Graph", symbol: "⌘" },
];

function TreeView({ node, path, found }: { node: TreeNode | null; path: number[]; found: boolean }) {
  if (!node) return <span className="ds-tree-empty" aria-hidden="true" />;
  const inPath = path.includes(node.value);
  const isFound = found && path[path.length - 1] === node.value;
  return (
    <div className="ds-tree-node-wrap">
      <div className={`ds-tree-node ${isFound ? "found" : inPath ? "visited" : ""}`}>{node.value}</div>
      {(node.left || node.right) && (
        <div className="ds-tree-children">
          <TreeView node={node.left} path={path} found={found} />
          <TreeView node={node.right} path={path} found={found} />
        </div>
      )}
    </div>
  );
}

export default function DataStructures() {
  const [mode, setMode] = useState<StructureMode>("stack");
  const [input, setInput] = useState("42");
  const [stack, setStack] = useState([12, 24, 36]);
  const [queue, setQueue] = useState([12, 24, 36]);
  const [list, setList] = useState([8, 16, 24]);
  const [tree, setTree] = useState<TreeNode | null>(() =>
    [40, 20, 60, 10, 30, 50, 70].reduce<TreeNode | null>((root, value) => insertBst(root, value), null),
  );
  const [treePath, setTreePath] = useState<number[]>([]);
  const [treeFound, setTreeFound] = useState(false);
  const [message, setMessage] = useState("Choose an operation to explore how this data structure behaves.");
  const [graphMethod, setGraphMethod] = useState<TraversalMethod>("BFS");
  const [graphSteps, setGraphSteps] = useState<GraphStep[]>([]);
  const [graphIndex, setGraphIndex] = useState(0);
  const [graphPlaying, setGraphPlaying] = useState(false);

  const numericValue = Number(input);
  const validInput = input.trim() !== "" && Number.isSafeInteger(numericValue) && Math.abs(numericValue) <= 9999;
  const graphStep = graphSteps[graphIndex];

  useEffect(() => {
    if (!graphPlaying) return;
    if (graphIndex >= graphSteps.length - 1) {
      setGraphPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setGraphIndex((index) => index + 1), 720);
    return () => window.clearTimeout(timer);
  }, [graphPlaying, graphIndex, graphSteps.length]);

  function record(text: string) {
    setMessage(text);
  }

  function pushStack() {
    if (!validInput) return;
    setStack((values) => [...values, numericValue]);
    record(`Push ${numericValue}: it becomes the new top of the stack.`);
  }
  function popStack() {
    if (!stack.length) return record("The stack is empty. Nothing can be popped.");
    const value = stack[stack.length - 1];
    setStack((values) => values.slice(0, -1));
    record(`Pop ${value}: the most recently pushed value leaves first (LIFO).`);
  }
  function enqueue() {
    if (!validInput) return;
    setQueue((values) => [...values, numericValue]);
    record(`Enqueue ${numericValue}: it joins the back of the queue.`);
  }
  function dequeue() {
    if (!queue.length) return record("The queue is empty. Nothing can be dequeued.");
    const value = queue[0];
    setQueue((values) => values.slice(1));
    record(`Dequeue ${value}: the earliest value leaves first (FIFO).`);
  }
  function addList(position: "head" | "tail") {
    if (!validInput) return;
    setList((values) => position === "head" ? [numericValue, ...values] : [...values, numericValue]);
    record(`Insert ${numericValue} at the ${position} of the singly linked list.`);
  }
  function deleteList() {
    if (!validInput) return;
    if (!list.includes(numericValue)) return record(`${numericValue} is not in the linked list.`);
    setList((values) => values.filter((value) => value !== numericValue));
    record(`Delete the node containing ${numericValue}. All matching values are removed.`);
  }
  function searchList() {
    if (!validInput) return;
    const index = list.indexOf(numericValue);
    record(index < 0 ? `${numericValue} was not found in the linked list.` : `Found ${numericValue} at position ${index + 1} after ${index + 1} node checks.`);
  }
  function insertTree() {
    if (!validInput) return;
    const exists = inorderTraversal(tree).includes(numericValue);
    setTree((root) => insertBst(root, numericValue));
    setTreePath([]);
    setTreeFound(false);
    record(exists ? `${numericValue} already exists. Duplicate keys are ignored.` : `Insert ${numericValue} by comparing from the root until an empty child is found.`);
  }
  function searchTree() {
    if (!validInput) return;
    const path = bstSearchPath(tree, numericValue);
    const found = path[path.length - 1] === numericValue;
    setTreePath(path);
    setTreeFound(found);
    record(found
      ? `Found ${numericValue}. The highlighted path shows each comparison from the root.`
      : path.length ? `${numericValue} is not in the tree. The highlighted path shows where the search stopped.` : "The tree is empty.");
  }
  function runGraph(method: TraversalMethod) {
    setGraphPlaying(false);
    const next = createGraphTraversal(method);
    setGraphMethod(method);
    setGraphSteps(next);
    setGraphIndex(0);
    setGraphPlaying(true);
    record(`${method} traversal started at node A. Watch the frontier and visited nodes change.`);
  }
  function resetGraph() {
    setGraphPlaying(false);
    setGraphSteps([]);
    setGraphIndex(0);
    record("Graph traversal reset. Choose BFS or DFS to begin again.");
  }

  return (
    <section className="ds-section" id="data-structures">
      <div className="ds-section-heading">
        <div>
          <div className="ds-eyebrow">BEYOND ARRAYS · CORE COMPUTER SCIENCE</div>
          <h2>Data structures lab</h2>
          <p>Explore how data is organized, updated, and traversed. Every operation is explained as it happens.</p>
        </div>
        <span className="ds-section-tag">MODULE 02 / STRUCTURES</span>
      </div>

      <div className="ds-workbench">
        <div className="ds-tabs" role="tablist" aria-label="Choose a data structure">
          {MODES.map((item) => (
            <button key={item.id} role="tab" aria-selected={mode === item.id} className={mode === item.id ? "ds-tab active" : "ds-tab"} onClick={() => { setMode(item.id); setGraphPlaying(false); setMessage(`Opened the ${item.label} playground.`); }}>
              <span>{item.symbol}</span>{item.label}
            </button>
          ))}
        </div>

        <div className="ds-workspace">
          <div className="ds-controls">
            <div className="ds-control-title"><span>OPERATIONS</span><span>01</span></div>
            {mode !== "graph" && (
              <>
                <label htmlFor="ds-value">VALUE</label>
                <input id="ds-value" type="number" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && validInput) { if (mode === "stack") pushStack(); else if (mode === "queue") enqueue(); else if (mode === "linked-list") addList("tail"); else insertTree(); } }} />
                {!validInput && <small className="ds-validation">Enter a whole number from −9999 to 9999.</small>}
              </>
            )}
            {mode === "stack" && <div className="ds-action-grid"><button onClick={pushStack} disabled={!validInput}>＋ Push</button><button onClick={popStack} disabled={!stack.length}>− Pop</button></div>}
            {mode === "queue" && <div className="ds-action-grid"><button onClick={enqueue} disabled={!validInput}>＋ Enqueue</button><button onClick={dequeue} disabled={!queue.length}>− Dequeue</button></div>}
            {mode === "linked-list" && <div className="ds-action-stack"><button onClick={() => addList("head")} disabled={!validInput}>Insert at head</button><button onClick={() => addList("tail")} disabled={!validInput}>Insert at tail</button><button onClick={deleteList} disabled={!validInput}>Delete value</button><button onClick={searchList} disabled={!validInput}>Search value</button></div>}
            {mode === "bst" && <div className="ds-action-stack"><button onClick={insertTree} disabled={!validInput}>＋ Insert node</button><button onClick={searchTree} disabled={!validInput}>⌕ Search node</button><button onClick={() => { setTree(null); setTreePath([]); setTreeFound(false); record("Binary search tree cleared."); }}>Clear tree</button></div>}
            {mode === "graph" && (
              <>
                <label htmlFor="ds-method">TRAVERSAL</label>
                <select id="ds-method" value={graphMethod} onChange={(event) => { setGraphPlaying(false); setGraphSteps([]); setGraphIndex(0); setGraphMethod(event.target.value as TraversalMethod); }}>
                  <option value="BFS">Breadth-first search (BFS)</option>
                  <option value="DFS">Depth-first search (DFS)</option>
                </select>
                <div className="ds-action-stack"><button onClick={() => runGraph(graphMethod)}>▶ Run {graphMethod}</button><button onClick={() => runGraph(graphMethod === "BFS" ? "DFS" : "BFS")}>Switch to {graphMethod === "BFS" ? "DFS" : "BFS"}</button><button onClick={resetGraph}>Reset traversal</button></div>
                <div className="ds-playback">
                  <button onClick={() => { setGraphPlaying(false); setGraphIndex((index) => Math.max(0, index - 1)); }} disabled={!graphSteps.length || graphIndex === 0}>← Back</button>
                  <button onClick={() => setGraphPlaying((playing) => !playing)} disabled={!graphSteps.length || graphIndex === graphSteps.length - 1}>{graphPlaying ? "Pause" : "Play"}</button>
                  <button onClick={() => { setGraphPlaying(false); setGraphIndex((index) => Math.min(graphSteps.length - 1, index + 1)); }} disabled={!graphSteps.length || graphIndex === graphSteps.length - 1}>Next →</button>
                </div>
              </>
            )}
            <div className="ds-rule"><strong>{mode === "stack" ? "LIFO" : mode === "queue" ? "FIFO" : mode === "linked-list" ? "Sequential links" : mode === "bst" ? "Left < Root < Right" : "Explore by layers or depth"}</strong><span>{mode === "stack" ? "Last In, First Out" : mode === "queue" ? "First In, First Out" : mode === "linked-list" ? "Each node points to the next node" : mode === "bst" ? "Each subtree preserves the search order" : "BFS uses a queue; DFS uses a stack"}</span></div>
          </div>

          <div className="ds-visual">
            {mode === "stack" && (
              <div className="ds-stack-view">
                <div className="ds-structure-caption">TOP ↓</div>
                <div className="ds-stack-items">
                  {stack.length ? [...stack].reverse().map((value, index) => <div className={index === 0 ? "ds-stack-item top" : "ds-stack-item"} key={`${value}-${stack.length - index}`}><span>{value}</span><small>{index === 0 ? "TOP" : ""}</small></div>) : <div className="ds-empty">Stack is empty</div>}
                </div>
                <div className="ds-base-line" />
                <div className="ds-structure-caption">{stack.length} ITEM{stack.length === 1 ? "" : "S"} · ARRAY-BACKED STACK</div>
              </div>
            )}
            {mode === "queue" && (
              <div className="ds-queue-view">
                <div className="ds-queue-labels"><span>FRONT · DEQUEUE ←</span><span>ENQUEUE · REAR →</span></div>
                <div className="ds-queue-items">{queue.length ? queue.map((value, index) => <div className={index === 0 ? "ds-queue-item front" : "ds-queue-item"} key={`${value}-${index}`}>{value}</div>) : <div className="ds-empty">Queue is empty</div>}</div>
                <div className="ds-structure-caption">{queue.length} ITEM{queue.length === 1 ? "" : "S"} · ARRAY-BASED QUEUE</div>
              </div>
            )}
            {mode === "linked-list" && (
              <div className="ds-list-view">
                <div className="ds-structure-caption">HEAD → TAIL</div>
                <div className="ds-list-items">{list.length ? list.map((value, index) => <div className="ds-list-node" key={`${value}-${index}`}><span>{value}</span>{index < list.length - 1 && <b>→</b>}</div>) : <div className="ds-empty">Head → null</div>}</div>
                <div className="ds-structure-caption">SINGLY LINKED LIST · {list.length} NODE{list.length === 1 ? "" : "S"}</div>
              </div>
            )}
            {mode === "bst" && (
              <div className="ds-tree-view">
                {tree ? <TreeView node={tree} path={treePath} found={treeFound} /> : <div className="ds-empty">Tree is empty. Insert a value to create the root.</div>}
                <div className="ds-structure-caption">BINARY SEARCH TREE · INORDER: [{inorderTraversal(tree).join(", ")}]</div>
              </div>
            )}
            {mode === "graph" && (
              <div className="ds-graph-view">
                <svg viewBox="0 0 500 270" role="img" aria-label="Undirected graph with seven nodes and eight edges">
                  {GRAPH_EDGES.map(([from, to]) => {
                    const a = GRAPH_POSITIONS[from], b = GRAPH_POSITIONS[to];
                    return <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={graphStep?.visited.includes(from) && graphStep.visited.includes(to) ? "ds-edge visited" : "ds-edge"} />;
                  })}
                  {GRAPH_NODES.map((node) => {
                    const point = GRAPH_POSITIONS[node];
                    const visited = graphStep?.visited.includes(node) ?? false;
                    const current = graphStep?.current === node;
                    const queued = graphStep?.frontier.includes(node) ?? false;
                    return <g key={node} transform={`translate(${point.x} ${point.y})`} className={`ds-graph-node ${current ? "current" : visited ? "visited" : queued ? "frontier" : ""}`}>
                      <circle r="22" /><text textAnchor="middle" dy="5">{node}</text>
                    </g>;
                  })}
                </svg>
                <div className="ds-graph-legend"><span><i className="node-legend current" />Current</span><span><i className="node-legend visited" />Visited</span><span><i className="node-legend frontier" />Frontier</span></div>
                <div className="ds-graph-state"><span>VISITED: {graphStep?.visited.join(" → ") || "—"}</span><span>FRONTIER: {graphStep?.frontier.join(" · ") || "—"}</span></div>
                {graphSteps.length > 0 && <div className="ds-graph-progress">STEP {graphIndex + 1} / {graphSteps.length}</div>}
              </div>
            )}
            <div className="ds-message" aria-live="polite">{graphStep?.message && mode === "graph" ? graphStep.message : message}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
