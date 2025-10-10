// src/components/TicTacToe.tsx

import { useState, useEffect } from "react";
import "./TicTacToe.css";

// ... (calculateWinner function remains the same)
const calculateWinner = (squares: (string | null)[]) => {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6],             // diagonals
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  if (squares.every(square => square !== null)) {
    return 'Draw';
  }
  return null;
};

const TicTacToe = () => {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  // ... (rest of state and functions are the same)
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => { const gameWinner = calculateWinner(board); if (gameWinner) { setWinner(gameWinner); } }, [board]);
  const handleClick = (index: number) => { if (winner || board[index]) { return; } const newBoard = [...board]; newBoard[index] = isXNext ? "X" : "O"; setBoard(newBoard); setIsXNext(!isXNext); };
  const handleReset = () => { setBoard(Array(9).fill(null)); setIsXNext(true); setWinner(null); };

  const renderSquare = (index: number) => {
    const value = board[index];
    const playerClass = value ? (value === 'X' ? 'x' : 'o') : '';
    return (
      <button 
        className={`square ${playerClass}`} 
        onClick={() => handleClick(index)}
      >
        {/* --- THE CRUCIAL CHANGE IS HERE --- */}
        {/* We wrap the character in a span to position it absolutely */}
        <span className="marker">{value}</span>
      </button>
    );
  };

  let status;
  if (winner) {
    status = winner === 'Draw' ? "It's a Draw!" : `Winner: ${winner}`;
  } else {
    status = `Next player: ${isXNext ? "X" : "O"}`;
  }

  return (
    <div className="tic-tac-toe-game">
      <div className="game-status">{status}</div>
      <div className="board-wrapper">
        <div className="board-grid">
          {Array.from({ length: 9 }).map((_, index) => renderSquare(index))}
        </div>
      </div>
      <button className="game-button" onClick={handleReset}>
        Play Again
      </button>
    </div>
  );
};

export default TicTacToe;