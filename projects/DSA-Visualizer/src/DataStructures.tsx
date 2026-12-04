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
import {
  avlBalance,
  avlInorder,
  avlSearchPath,
  insertAvl,
  insertRedBlack,
  redBlackInorder,
  redBlackSearchPath,
  type AvlNode,
  type RedBlackNode,
} from "./advancedAlgorithms";
import { createPathfindingSteps, WEIGHTED_GRAPH_EDGES, type PathfindingMethod } from "./advancedAlgorithms";
import "./data-structures.css";

type StructureMode = "stack" | "queue" | "linked-list" | "bst" | "avl" | "red-black" | "graph";
type GraphMethod = TraversalMethod | PathfindingMethod;
type VisualGraphStep = GraphStep & {
  codeLine?: number;
  distances?: Record<string, number>;
  path?: string[];
};

const MODES: { id: StructureMode; label: string; symbol: string }[] = [
  { id: "stack", label: "Stack", symbol: "▤" },
  { id: "queue", label: "Queue", symbol: "⇥" },
  { id: "linked-list", label: "Linked List", symbol: "↗" },
  { id: "bst", label: "BST", symbol: "⑂" },
  { id: "avl", label: "AVL Tree", symbol: "△" },
  { id: "red-black", label: "Red-Black", symbol: "◉" },
  { id: "graph", label: "Graph", symbol: "⌘" },
];

const GRAPH_PSEUDOCODE: Record<GraphMethod, string[]> = {
  BFS: ["queue ← [start]", "mark start as discovered", "while queue is not empty:", "  node ← dequeue(queue)", "  for each neighbor of node:", "    if neighbor is undiscovered:", "      mark discovered; enqueue"],
  DFS: ["stack ← [start]", "while stack is not empty:", "  node ← pop(stack)", "  if node is undiscovered:", "    mark node visited", "    push unvisited neighbors"],
  Dijkstra: ["dist[start] ← 0", "while frontier is not empty:", "  u ← frontier node with min dist", "  if u = goal: stop", "  mark u visited", "  for each weighted neighbor v:", "    relax dist[v]; save predecessor[v]"],
  "A*": ["g[start] ← 0; f[start] ← h(start)", "while frontier is not empty:", "  u ← frontier node with min f=g+h", "  if u = goal: stop", "  mark u visited", "  for each neighbor v:", "    g[v] ← g[u] + cost(u,v)", "    f[v] ← g[v] + h(v)", "    save predecessor[v]"],
};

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

function AvlTreeView({ node, path, found }: { node: AvlNode | null; path: number[]; found: boolean }) {
  if (!node) return <span className="ds-tree-empty" aria-hidden="true" />;
  const inPath = path.includes(node.value);
  const isFound = found && path[path.length - 1] === node.value;
  return (
    <div className="ds-tree-node-wrap">
      <div className={`ds-tree-node avl ${isFound ? "found" : inPath ? "visited" : ""}`}>
        <strong>{node.value}</strong><small>BF {avlBalance(node)}</small>
      </div>
      {(node.left || node.right) && (
        <div className="ds-tree-children">
          <AvlTreeView node={node.left} path={path} found={found} />
          <AvlTreeView node={node.right} path={path} found={found} />
        </div>
      )}
    </div>
  );
}

function RedBlackTreeView({ node, path, found }: { node: RedBlackNode | null; path: number[]; found: boolean }) {
  if (!node) return <span className="ds-tree-empty" aria-hidden="true" />;
  const inPath = path.includes(node.value);
  const isFound = found && path[path.length - 1] === node.value;
  return (
    <div className="ds-tree-node-wrap">
      <div className={`ds-tree-node rb ${node.color} ${isFound ? "found" : inPath ? "visited" : ""}`}>
        <strong>{node.value}</strong><small>{node.color === "red" ? "RED" : "BLACK"}</small>
      </div>
      {(node.left || node.right) && (
        <div className="ds-tree-children">
          <RedBlackTreeView node={node.left} path={path} found={found} />
          <RedBlackTreeView node={node.right} path={path} found={found} />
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
  const [avlTree, setAvlTree] = useState<AvlNode | null>(() =>
    [40, 20, 60, 10, 30, 50, 70].reduce<AvlNode | null>((root, value) => insertAvl(root, value), null),
  );
  const [redBlackTree, setRedBlackTree] = useState<RedBlackNode | null>(() =>
    [40, 20, 60, 10, 30, 50, 70].reduce<RedBlackNode | null>((root, value) => insertRedBlack(root, value), null),
  );
  const [treePath, setTreePath] = useState<number[]>([]);
  const [treeFound, setTreeFound] = useState(false);
  const [message, setMessage] = useState("Choose an operation to explore how this data structure behaves.");
  const [graphMethod, setGraphMethod] = useState<GraphMethod>("BFS");
  const [startNode, setStartNode] = useState("A");
  const [goalNode, setGoalNode] = useState("G");
  const [graphSteps, setGraphSteps] = useState<VisualGraphStep[]>([]);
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
    if (mode === "bst") {
      const exists = inorderTraversal(tree).includes(numericValue);
      setTree((root) => insertBst(root, numericValue));
      record(exists ? `${numericValue} already exists. Duplicate keys are ignored.` : `Insert ${numericValue} into the binary search tree.`);
    } else if (mode === "avl") {
      const exists = avlInorder(avlTree).includes(numericValue);
      setAvlTree((root) => insertAvl(root, numericValue));
      record(exists ? `${numericValue} already exists. Duplicate keys are ignored.` : `Insert ${numericValue}; AVL rotations restore a balance factor of −1, 0, or 1.`);
    } else if (mode === "red-black") {
      const exists = redBlackInorder(redBlackTree).includes(numericValue);
      setRedBlackTree((root) => insertRedBlack(root, numericValue));
      record(exists ? `${numericValue} already exists. Duplicate keys are ignored.` : `Insert ${numericValue}; recoloring and rotations preserve red-black properties.`);
    }
    setTreePath([]);
    setTreeFound(false);
  }
  function searchTree() {
    if (!validInput) return;
    const path = mode === "bst"
      ? bstSearchPath(tree, numericValue)
      : mode === "avl"
        ? avlSearchPath(avlTree, numericValue)
        : redBlackSearchPath(redBlackTree, numericValue);
    const found = path[path.length - 1] === numericValue;
    setTreePath(path);
    setTreeFound(found);
    record(found
      ? `Found ${numericValue}. The highlighted path shows each comparison from the root.`
      : path.length ? `${numericValue} is not in the tree. The highlighted path shows where the search stopped.` : "The tree is empty.");
  }
  function clearTree() {
    if (mode === "bst") setTree(null);
    if (mode === "avl") setAvlTree(null);
    if (mode === "red-black") setRedBlackTree(null);
    setTreePath([]);
    setTreeFound(false);
    record(`${mode === "bst" ? "Binary search" : mode === "avl" ? "AVL" : "Red-Black"} tree cleared.`);
  }
  function runGraph(method: GraphMethod) {
    setGraphPlaying(false);
    const next: VisualGraphStep[] = method === "BFS" || method === "DFS"
      ? createGraphTraversal(method, startNode)
      : createPathfindingSteps(method, startNode, goalNode);
    setGraphMethod(method);
    setGraphSteps(next);
    setGraphIndex(0);
    setGraphPlaying(true);
    record(`${method} started at ${startNode}${method === "BFS" || method === "DFS" ? "" : ` with goal ${goalNode}`}.`);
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
            <button key={item.id} role="tab" aria-selected={mode === item.id} className={mode === item.id ? "ds-tab active" : "ds-tab"} onClick={() => { setMode(item.id); setGraphPlaying(false); setGraphSteps([]); setGraphIndex(0); setTreePath([]); setTreeFound(false); setMessage(`Opened the ${item.label} playground.`); }}>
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
            {(mode === "bst" || mode === "avl" || mode === "red-black") && <div className="ds-action-stack"><button onClick={insertTree} disabled={!validInput}>＋ Insert node</button><button onClick={searchTree} disabled={!validInput}>⌕ Search node</button><button onClick={clearTree}>Clear tree</button></div>}
            {mode === "graph" && (
              <>
                <label htmlFor="ds-method">TRAVERSAL</label>
                <select id="ds-method" value={graphMethod} onChange={(event) => { setGraphPlaying(false); setGraphSteps([]); setGraphIndex(0); setGraphMethod(event.target.value as GraphMethod); }}>
                  <option value="BFS">Breadth-first search (BFS)</option>
                  <option value="DFS">Depth-first search (DFS)</option>
                  <option value="Dijkstra">Dijkstra shortest path</option>
                  <option value="A*">A* pathfinding</option>
                </select>
                <div className="ds-graph-endpoints">
                  <label htmlFor="ds-start">START</label>
                  <select id="ds-start" value={startNode} onChange={(event) => { setStartNode(event.target.value); setGraphSteps([]); setGraphPlaying(false); }}>
                    {GRAPH_NODES.map((node) => <option key={node} value={node}>{node}</option>)}
                  </select>
                  <label htmlFor="ds-goal">GOAL</label>
                  <select id="ds-goal" value={goalNode} onChange={(event) => { setGoalNode(event.target.value); setGraphSteps([]); setGraphPlaying(false); }}>
                    {GRAPH_NODES.map((node) => <option key={node} value={node}>{node}</option>)}
                  </select>
                </div>
                <div className="ds-action-stack"><button onClick={() => runGraph(graphMethod)}>▶ Run {graphMethod}</button><button onClick={() => runGraph(graphMethod === "BFS" ? "DFS" : graphMethod === "DFS" ? "Dijkstra" : graphMethod === "Dijkstra" ? "A*" : "BFS")}>Try next algorithm</button><button onClick={resetGraph}>Reset traversal</button></div>
                <div className="ds-playback">
                  <button onClick={() => { setGraphPlaying(false); setGraphIndex((index) => Math.max(0, index - 1)); }} disabled={!graphSteps.length || graphIndex === 0}>← Back</button>
                  <button onClick={() => setGraphPlaying((playing) => !playing)} disabled={!graphSteps.length || graphIndex === graphSteps.length - 1}>{graphPlaying ? "Pause" : "Play"}</button>
                  <button onClick={() => { setGraphPlaying(false); setGraphIndex((index) => Math.min(graphSteps.length - 1, index + 1)); }} disabled={!graphSteps.length || graphIndex === graphSteps.length - 1}>Next →</button>
                </div>
              </>
            )}
            <div className="ds-rule"><strong>{mode === "stack" ? "LIFO" : mode === "queue" ? "FIFO" : mode === "linked-list" ? "Sequential links" : mode === "bst" ? "Left < Root < Right" : mode === "avl" ? "Balance factor ∈ {−1, 0, 1}" : mode === "red-black" ? "Root black · no red-red edge" : "Explore by layers, depth, or cost"}</strong><span>{mode === "stack" ? "Last In, First Out" : mode === "queue" ? "First In, First Out" : mode === "linked-list" ? "Each node points to the next node" : mode === "bst" ? "Each subtree preserves the search order" : mode === "avl" ? "Height-balanced BST with single and double rotations" : mode === "red-black" ? "Left-leaning red-black tree with recoloring and rotations" : "BFS/DFS traverse; Dijkstra/A* find weighted paths"}</span></div>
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
            {mode === "avl" && (
              <div className="ds-tree-view">
                {avlTree ? <AvlTreeView node={avlTree} path={treePath} found={treeFound} /> : <div className="ds-empty">AVL tree is empty. Insert a value to create the root.</div>}
                <div className="ds-structure-caption">AVL TREE · BALANCE FACTOR SHOWN ON EACH NODE · INORDER: [{avlInorder(avlTree).join(", ")}]</div>
              </div>
            )}
            {mode === "red-black" && (
              <div className="ds-tree-view">
                {redBlackTree ? <RedBlackTreeView node={redBlackTree} path={treePath} found={treeFound} /> : <div className="ds-empty">Red-Black tree is empty. Insert a value to create the root.</div>}
                <div className="ds-structure-caption">RED-BLACK TREE · NODE COLORS SHOWN · INORDER: [{redBlackInorder(redBlackTree).join(", ")}]</div>
              </div>
            )}
            {mode === "graph" && (
              <div className="ds-graph-view">
                <svg viewBox="0 0 500 300" role="img" aria-label="Weighted undirected graph with seven nodes">
                  {GRAPH_EDGES.map(([from, to]) => {
                    const a = GRAPH_POSITIONS[from], b = GRAPH_POSITIONS[to];
                    const onPath = graphStep?.path?.some((node, index, path) => index < path.length - 1 && ((node === from && path[index + 1] === to) || (node === to && path[index + 1] === from))) ?? false;
                    const weight = WEIGHTED_GRAPH_EDGES.find(([x, y]) => (x === from && y === to) || (x === to && y === from))?.[2] ?? 1;
                    return <g key={`${from}-${to}`}>
                      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={`ds-edge ${graphStep?.visited.includes(from) && graphStep.visited.includes(to) ? "visited" : ""} ${onPath ? "path" : ""}`} />
                      <text className="ds-edge-weight" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 7}>{weight}</text>
                    </g>;
                  })}
                  {GRAPH_NODES.map((node) => {
                    const point = GRAPH_POSITIONS[node];
                    const visited = graphStep?.visited.includes(node) ?? false;
                    const current = graphStep?.current === node;
                    const queued = graphStep?.frontier.includes(node) ?? false;
                    const onPath = graphStep?.path?.includes(node) ?? false;
                    const distance = graphStep?.distances?.[node];
                    return <g key={node} transform={`translate(${point.x} ${point.y})`} className={`ds-graph-node ${current ? "current" : visited ? "visited" : queued ? "frontier" : ""} ${onPath ? "path" : ""} ${node === startNode ? "start" : ""} ${node === goalNode ? "goal" : ""}`}>
                      <circle r="22" /><text textAnchor="middle" dy="5">{node}</text>
                      {distance !== undefined && <text className="ds-node-distance" textAnchor="middle" dy="39">{Number.isFinite(distance) ? `g=${distance}` : "g=∞"}</text>}
                    </g>;
                  })}
                </svg>
                <div className="ds-graph-legend"><span><i className="node-legend current" />Current</span><span><i className="node-legend visited" />Visited</span><span><i className="node-legend frontier" />Frontier</span><span><i className="node-legend path" />Path</span></div>
                <div className="ds-graph-state"><span>VISITED: {graphStep?.visited.join(" → ") || "—"}</span><span>FRONTIER: {graphStep?.frontier.join(" · ") || "—"}</span><span>PATH: {graphStep?.path?.join(" → ") || "—"}</span></div>
                {graphSteps.length > 0 && <div className="ds-graph-progress">STEP {graphIndex + 1} / {graphSteps.length}</div>}
                <div className="ds-code-panel">
                  <div className="ds-code-heading"><span>LIVE PSEUDOCODE</span><span>{graphMethod} · STEP TRACE</span></div>
                  <ol>
                    {GRAPH_PSEUDOCODE[graphMethod].map((line, index) => <li key={`${graphMethod}-${index}`} className={graphStep?.codeLine === index ? "active" : ""}><code>{line}</code></li>)}
                  </ol>
                </div>
              </div>
            )}
            <div className="ds-message" aria-live="polite">{graphStep?.message && mode === "graph" ? graphStep.message : message}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
