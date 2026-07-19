import React from "react";
import { motion } from "framer-motion";

const Tree = ({ heap, heapSize, highlight }) => {
  const visibleHeap = heap.slice(0, heapSize);

  const width = 700;
  const levelGap = 90;

  const positions = visibleHeap.map((_, i) => {
    let level = Math.floor(Math.log2(i + 1));
    let nodesInLevel = Math.pow(2, level);
    let gap = width / (nodesInLevel + 1);
    let indexInLevel = i - (Math.pow(2, level) - 1);

    return {
      x: gap * (indexInLevel + 1),
      y: level * levelGap + 40,
    };
  });

  if (visibleHeap.length === 0) {
    return (
      <svg viewBox={`0 0 ${width} 200`} width="100%" height="200">
        <text
          x={width / 2}
          y="100"
          textAnchor="middle"
          fill="#8b98b3"
          fontFamily="'JetBrains Mono', monospace"
          fontSize="14"
        >
          Enter numbers and click Insertion to build a heap
        </text>
      </svg>
    );
  }

  const maxLevel = Math.floor(Math.log2(visibleHeap.length));
  const height = (maxLevel + 1) * levelGap + 80;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {visibleHeap.map((_, i) => {
        let l = 2 * i + 1;
        let r = 2 * i + 2;
        return (
          <g key={i}>
            {l < visibleHeap.length && (
              <line
                x1={positions[i].x}
                y1={positions[i].y}
                x2={positions[l].x}
                y2={positions[l].y}
                stroke="#263349"
                strokeWidth="2"
              />
            )}
            {r < visibleHeap.length && (
              <line
                x1={positions[i].x}
                y1={positions[i].y}
                x2={positions[r].x}
                y2={positions[r].y}
                stroke="#263349"
                strokeWidth="2"
              />
            )}
          </g>
        );
      })}

      {visibleHeap.map((val, i) => (
        <motion.g
          key={i}
          initial={false}
          animate={{ x: positions[i].x, y: positions[i].y }}
          transition={{ duration: 0.4 }}
        >
          <circle
            r="24"
            fill={highlight.includes(i) ? "#f5a623" : "#2dd4bf"}
            stroke={highlight.includes(i) ? "#b45309" : "#0f766e"}
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            dy="5"
            fill="#071019"
            fontFamily="'JetBrains Mono', monospace"
            fontSize="14"
            fontWeight="700"
          >
            {val}
          </text>
        </motion.g>
      ))}
    </svg>
  );
};

export default Tree;