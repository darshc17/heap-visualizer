import React from "react";

const ArrayView = ({ heap, heapSize, highlight }) => {
  // Only show the active heap portion (important during deletion,
  // where heapSize shrinks but the underlying array is still full length)
  const visibleHeap = heap.slice(0, heapSize);

  return (
    <div className="array">
      {visibleHeap.map((value, index) => {
        let className = "box";

        if (highlight.includes(index)) {
          className += " highlight";
        }

        return (
          <div key={index} className="array-cell">
            <div className={className}>{value}</div>
            <span className="array-index">{index}</span>
          </div>
        );
      })}
    </div>
  );
};

export default ArrayView;