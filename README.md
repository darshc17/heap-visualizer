# Heap Visualizer

An interactive React app that animates how a **binary max-heap** is built from an array (insertion) and how it's fully sorted via **heap sort** (deletion). Watch each compare/swap step play out live on both the array and the tree, pause/resume mid-animation, and see the sorted output build up in real time.

![Heap Visualizer preview](./preview.png)

## Features

- **Insertion mode** — enter a comma-separated list of numbers and watch the max-heap get built step by step, with each insert/compare/swap animated on both the array view and the tree.
- **Deletion mode** — runs a full heap sort. If no heap is currently built, it's constructed silently first, then deletion animates from there. The Sorted Array panel fills up live, right alongside the shrinking heap.
- **Pause / Resume** — freeze the animation at any step and pick up exactly where you left off.
- **Live dual view** — a memory-cell style array (with index labels) synced with an animated tree diagram, so you can always see the array-to-tree relationship a heap relies on.
- **Responsive layout** — the sorted-array side panel gracefully stacks below the main view on smaller screens.

## Tech Stack

- [React](https://react.dev/) (Create React App)
- [Framer Motion](https://www.framer.com/motion/) for smooth node repositioning in the tree
- Plain CSS (no framework) — custom dark "console" theme

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or later recommended)
- npm (comes with Node.js)

### Installation

```bash
git clone https://github.com/darshc17/heap-visualizer.git
cd heap-visualizer
npm install
```

### Run locally

```bash
npm start
```

Opens the app at [http://localhost:3000](http://localhost:3000). The page reloads automatically as you edit source files.

### Build for production

```bash
npm run build
```

Outputs an optimized build to the `build/` folder.

## Usage

1. Type a comma-separated list of numbers into the input box (e.g. `9,5,7,8,5,4,3`).
2. Click **Insertion** to build a max-heap — the tree and array animate one step at a time.
3. Click **Deletion** to run heap sort. If you haven't built a heap yet, it's built silently first, then deletion animates and the **Sorted Array** panel fills up on the right.
4. Use **Pause / Play** at any point to freeze or resume the current animation.

## Project Structure

```
heap/
├── public/
├── src/
│   ├── components/
│   │   ├── ArrayView.js   # Renders the array as indexed memory cells
│   │   ├── Controls.js    # Input + Insertion/Deletion buttons
│   │   └── Tree.js        # Animated SVG tree view
│   ├── App.js              # App state, animation logic (insert/delete/pause)
│   ├── App.css             # Design system + component styles
│   └── index.js
└── package.json
```

## How It Works

- **Insertion** pushes each value onto the array, then "bubbles it up" by repeatedly comparing it to its parent (`Math.floor((i - 1) / 2)`) and swapping while the child is larger — the classic max-heap sift-up.
- **Deletion** repeatedly swaps the root with the last element, shrinks the heap, and sifts the new root down (`heapify`) — standard heap sort, which produces the sorted array in-place.
- All steps are precomputed into a list of actions (`insert`, `compare`, `swap`, `removeRoot`, `finalRemove`) and then replayed one at a time with a delay, which is what drives the animation and makes pause/resume possible.

## License

This project is open source and available under the [MIT License](LICENSE).