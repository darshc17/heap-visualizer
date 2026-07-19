import React, { useState, useRef } from "react";
import Tree from "./components/Tree";
import ArrayView from "./components/ArrayView";
import Controls from "./components/Controls";
import "./App.css";

const STEP_DELAY = 600; // ms between animated steps
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function App() {
  const [heap, setHeap] = useState([]);
  const [heapSize, setHeapSize] = useState(0);
  const [highlight, setHighlight] = useState([]);
  const [message, setMessage] = useState("Enter numbers and click Insertion");
  const [sorted, setSorted] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [mode, setMode] = useState("idle"); // "idle" | "insertion" | "deletion"

  // Refs mirror the latest heap/heapSize so our async animation loops
  // always read fresh values instead of a stale closure over old state.
  const heapRef = useRef([]);
  const heapSizeRef = useRef(0);
  const isPausedRef = useRef(false);
  const resumeResolverRef = useRef(null);

  // If currently paused, returns a promise that only resolves once
  // Resume/Play is pressed. Otherwise resolves immediately.
  const waitIfPaused = () => {
    if (!isPausedRef.current) return Promise.resolve();
    return new Promise((resolve) => {
      resumeResolverRef.current = resolve;
    });
  };

  const togglePause = () => {
    if (!isAnimating) return; // only meaningful mid-animation
    const next = !isPausedRef.current;
    isPausedRef.current = next;
    setIsPaused(next);

    if (!next && resumeResolverRef.current) {
      // Resuming: release whatever step was waiting
      resumeResolverRef.current();
      resumeResolverRef.current = null;
    }
  };

  const updateHeap = (newHeap) => {
    heapRef.current = newHeap;
    setHeap(newHeap);
  };

  const updateHeapSize = (n) => {
    heapSizeRef.current = n;
    setHeapSize(n);
  };

  // ---------- INSERTION (pure step builder) ----------
  const buildInsertionSteps = (input) => {
    let temp = [];
    let actions = [];

    input.forEach((val) => {
      actions.push({ type: "insert", value: val });

      temp.push(val);
      let i = temp.length - 1;

      while (i > 0) {
        let parent = Math.floor((i - 1) / 2);
        actions.push({ type: "compare", i, parent });

        if (temp[i] > temp[parent]) {
          actions.push({ type: "swap", i, j: parent });
          [temp[i], temp[parent]] = [temp[parent], temp[i]];
          i = parent;
        } else break;
      }
    });

    return actions;
  };

  // Same max-heapify logic as buildInsertionSteps, but with no
  // animation steps recorded — used to silently pre-build a heap
  // when Deletion is clicked before Insertion has ever run.
  const silentlyBuildHeap = (input) => {
    let temp = [];
    input.forEach((val) => {
      temp.push(val);
      let i = temp.length - 1;
      while (i > 0) {
        let parent = Math.floor((i - 1) / 2);
        if (temp[i] > temp[parent]) {
          [temp[i], temp[parent]] = [temp[parent], temp[i]];
          i = parent;
        } else break;
      }
    });
    return temp;
  };

  // ---------- DELETION (pure step builder) ----------
  const buildDeletionSteps = (input) => {
    let arr = [...input];
    let actions = [];

    const heapify = (n, i) => {
      let largest = i;
      let l = 2 * i + 1;
      let r = 2 * i + 2;

      if (l < n && arr[l] > arr[largest]) largest = l;
      if (r < n && arr[r] > arr[largest]) largest = r;

      if (largest !== i) {
        actions.push({ type: "swap", i, j: largest });
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        heapify(n, largest);
      }
    };

    for (let i = arr.length - 1; i > 0; i--) {
      actions.push({ type: "removeRoot", i });
      [arr[0], arr[i]] = [arr[i], arr[0]];
      heapify(i, 0);
    }

    actions.push({ type: "finalRemove" });
    return actions;
  };

  // Applies a single action to a local copy of the heap, updating
  // state/refs as it goes, and returns the new array for the next step.
  const applyAction = (action, arr) => {
    let newHeap = [...arr];

    switch (action.type) {
      case "insert":
        newHeap.push(action.value);
        updateHeapSize(newHeap.length);
        setHighlight([newHeap.length - 1]);
        setMessage(`Inserting ${action.value}...`);
        break;

      case "compare":
        setHighlight([action.i, action.parent]);
        setMessage("Comparing new node with its parent");
        break;

      case "swap":
        [newHeap[action.i], newHeap[action.j]] = [newHeap[action.j], newHeap[action.i]];
        setHighlight([action.i, action.j]);
        setMessage("Swapping to restore heap order");
        break;

      case "removeRoot": {
        let removed = newHeap[0];
        [newHeap[0], newHeap[action.i]] = [newHeap[action.i], newHeap[0]];
        setHighlight([0, action.i]);
        setSorted((prev) => [removed, ...prev]);
        updateHeapSize(action.i);
        setMessage(`Removed ${removed} from the heap`);
        break;
      }

      case "finalRemove": {
        let last = newHeap[0];
        setSorted((prev) => [last, ...prev]);
        updateHeapSize(0);
        setHighlight([0]);
        setMessage(`Moved ${last} to the sorted array`);
        break;
      }

      default:
        break;
    }

    updateHeap(newHeap);
    return newHeap;
  };

  // Plays a list of steps one at a time with a delay, animating as it goes.
  const runSteps = async (steps, startArr) => {
    let arr = startArr;
    for (let step of steps) {
      await waitIfPaused();
      arr = applyAction(step, arr);
      await sleep(STEP_DELAY);
    }
    setHighlight([]);
    return arr;
  };

  // ---------- INSERTION FLOW ----------
  const handleInsertion = async (inputArr) => {
    if (isAnimating) return;
    setIsAnimating(true);
    isPausedRef.current = false;
    setIsPaused(false);
    setMode("insertion");

    setSorted([]);
    updateHeap([]);
    updateHeapSize(0);
    setMessage("Building heap...");

    const steps = buildInsertionSteps(inputArr);
    await runSteps(steps, []);

    setMessage("Heap built successfully ✅");
    setIsAnimating(false);
  };

  // ---------- DELETION FLOW ----------
  const handleDeletion = async (inputArr) => {
    if (isAnimating) return;
    setIsAnimating(true);
    isPausedRef.current = false;
    setIsPaused(false);
    setHighlight([]);
    setMode("deletion");

    let startHeap;

    if (heapSizeRef.current === 0) {
      // No heap on screen yet — build one silently (no animation),
      // show the resulting tree, then move straight into deletion.
      const built = silentlyBuildHeap(inputArr);
      updateHeap(built);
      updateHeapSize(built.length);
      setSorted([]);
      setMessage("Heap ready — starting deletion (heap sort)");
      await sleep(STEP_DELAY);
      startHeap = built;
    } else {
      // A heap is already displayed (from a prior Insertion) — use it.
      startHeap = heapRef.current.slice(0, heapSizeRef.current);
      setSorted([]);
    }

    const steps = buildDeletionSteps(startHeap);
    await runSteps(steps, startHeap);

    setMessage("Sorted successfully ✅ (Heap Sort complete)");
    setIsAnimating(false);
    isPausedRef.current = false;
    setIsPaused(false);
  };

  return (
    <div className="app-shell">
      <div className="app">
        <div className="top">
          <p className="eyebrow">Data Structure Visualizer</p>
          <h1>Heap Visualizer</h1>

          <div className="controls">
            <Controls
              onInsertion={handleInsertion}
              onDeletion={handleDeletion}
              isAnimating={isAnimating}
            />

            <button
              onClick={togglePause}
              disabled={!isAnimating}
              className="pause-play-btn"
            >
              {isPaused ? "▶ Play" : "⏸ Pause"}
            </button>
          </div>

          <ArrayView heap={heap} heapSize={heapSize} highlight={highlight} />
        </div>

        <div className="tree-container">
          <Tree heap={heap} heapSize={heapSize} highlight={highlight} />
        </div>

        <div className="bottom">
          <p className="message">
            {message}
            {isPaused && " — ⏸ Paused"}
          </p>
        </div>
      </div>

      {mode === "deletion" && (
        <div className="sorted-panel">
          <h3>Sorted Array</h3>

          <div className="sorted">
            {sorted.length === 0 ? (
              <span className="sorted-empty">Waiting for first removal…</span>
            ) : (
              sorted.map((v, i) => <span key={i}>{v}</span>)
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;