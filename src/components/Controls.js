import React, { useState } from "react";

const Controls = ({ onInsertion, onDeletion, isAnimating }) => {
  const [input, setInput] = useState("");

  const parseInput = () =>
    input
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map(Number);

  const handleInsertion = () => {
    const arr = parseInput();
    if (arr.length === 0 || arr.some(isNaN)) {
      alert("Please enter valid comma-separated numbers, e.g. 5,3,8,1,2");
      return;
    }
    onInsertion(arr);
  };

  const handleDeletion = () => {
    const arr = parseInput();
    if (arr.length === 0 || arr.some(isNaN)) {
      alert("Please enter valid comma-separated numbers, e.g. 5,3,8,1,2");
      return;
    }
    onDeletion(arr);
  };

  return (
    <>
      <input
        placeholder="5,3,8,1,2"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        disabled={isAnimating}
      />

      <button className="btn-insertion" disabled={isAnimating} onClick={handleInsertion}>
        Insertion
      </button>

      <button className="btn-deletion" disabled={isAnimating} onClick={handleDeletion}>
        Deletion
      </button>
    </>
  );
};

export default Controls;