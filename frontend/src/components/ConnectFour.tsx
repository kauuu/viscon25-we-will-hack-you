// src/components/ConnectFour.tsx

import { useState } from "react";
import "./ConnectFour.css";

// ... (all helper functions like createEmptyBoard and checkForWin remain the same)
const ROWS = 6;
const COLS = 7;
const createEmptyBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));
// ... (checkForWin function is also unchanged)
const checkForWin = (currentBoard: (number | null)[][]): number | null => {
    // Check horizontal
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c <= COLS - 4; c++) {
        if (currentBoard[r][c] && currentBoard[r][c] === currentBoard[r][c + 1] && currentBoard[r][c] === currentBoard[r][c + 2] && currentBoard[r][c] === currentBoard[r][c + 3]) {
          return currentBoard[r][c];
        }
      }
    }
    // Check vertical
    for (let r = 0; r <= ROWS - 4; r++) {
      for (let c = 0; c < COLS; c++) {
        if (currentBoard[r][c] && currentBoard[r][c] === currentBoard[r + 1][c] && currentBoard[r][c] === currentBoard[r + 2][c] && currentBoard[r][c] === currentBoard[r + 3][c]) {
          return currentBoard[r][c];
        }
      }
    }
    // Check diagonal (down-right)
    for (let r = 0; r <= ROWS - 4; r++) {
      for (let c = 0; c <= COLS - 4; c++) {
        if (currentBoard[r][c] && currentBoard[r][c] === currentBoard[r + 1][c + 1] && currentBoard[r][c] === currentBoard[r + 2][c + 2] && currentBoard[r][c] === currentBoard[r + 3][c + 3]) {
          return currentBoard[r][c];
        }
      }
    }
    // Check diagonal (up-right)
    for (let r = 3; r < ROWS; r++) {
      for (let c = 0; c <= COLS - 4; c++) {
        if (currentBoard[r][c] && currentBoard[r][c] === currentBoard[r - 1][c + 1] && currentBoard[r][c] === currentBoard[r - 2][c + 2] && currentBoard[r][c] === currentBoard[r - 3][c + 3]) {
          return currentBoard[r][c];
        }
      }
    }
    return null;
  };


const ConnectFour = () => {
  const [board, setBoard] = useState<(number | null)[][]>(createEmptyBoard());
  // ... (rest of state and functions are the same)
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [winner, setWinner] = useState<number | null>(null);
  const [isDraw, setIsDraw] = useState(false);

  const handleColumnClick = (colIndex: number) => {
    if (winner || isDraw) return;

    let rowIndex = -1;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!board[r][colIndex]) {
        rowIndex = r;
        break;
      }
    }

    if (rowIndex === -1) {
      return;
    }

    const newBoard = board.map(row => [...row]);
    newBoard[rowIndex][colIndex] = currentPlayer;
    setBoard(newBoard);

    const gameWinner = checkForWin(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
    } else if (newBoard.every(row => row.every(cell => cell !== null))) {
      setIsDraw(true);
    } else {
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    }
  };

  const handleReset = () => {
    setBoard(createEmptyBoard());
    setCurrentPlayer(1);
    setWinner(null);
    setIsDraw(false);
  };
  
  let status;
  if (winner) {
    status = `Player ${winner} Wins!`;
  } else if (isDraw) {
    status = "It's a Draw!";
  } else {
    status = `Player ${currentPlayer}'s Turn`;
  }

  return (
    <div className="connect-four-game">
      <div className={`game-status player-${winner ? winner : currentPlayer}`}>
        {status}
      </div>

      {/* --- NEW WRAPPER DIV --- */}
      <div className="board-wrapper">
        <div className="connect-four-board">
          {board.flat().map((cell, index) => (
            <div
              key={index}
              className="cell"
              onClick={() => handleColumnClick(index % COLS)}
            >
              {cell && <div className={`piece player-${cell}`}></div>}
            </div>
          ))}
        </div>
      </div>

      <button className="game-button" onClick={handleReset}>
        Play Again
      </button>
    </div>
  );
};

export default ConnectFour;