import { useState, useEffect } from "react";
import "./BingoBoard.css";

// --- BINGO PHRASES ---
// A pool of phrases to be randomly selected for each new game.
const bingoPhrases = [
  "\"Can you see my screen?\"",
  "Someone's mic is unmuted",
  "\"Let's circle back to that\"",
  "Painfully awkward silence",
  "\"You're breaking up a bit\"",
  "Someone joins the call late",
  "\"...synergy...\"",
  "Presenter reads slide word-for-word",
  "\"Moving forward...\"",
  "Someone has a virtual background",
  "\"Just to piggyback on that...\"",
  "Cat or Dog appears on camera",
  "Someone mentions \"the new normal\"",
  "\"Let's take this offline\"",
  "\"Touch base\"",
  "An irrelevant question is asked",
  "\"It is what it is\"",
  "Someone is clearly eating",
  "\"Low-hanging fruit\"",
  "\"At the end of the day...\"",
  "You hear an echo",
  "Someone uses a reaction emoji",
  "\"Does that make sense?\"",
  "Someone complains about Mondays",
  "\"Think outside the box\"",
  "Presenter can't find the 'share' button",
  "Someone is driving during the call",
  "\"Win-win situation\"",
  "You hear a baby or child",
  "Someone has a technical issue",
];

// --- WINNING COMBINATIONS ---
// Pre-defined array of all possible winning lines.
const winningCombinations = [
  // Rows
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  // Columns
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  // Diagonals
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

// --- TYPE DEFINITION ---
type BingoCell = {
  text: string;
  selected: boolean;
};

// --- COMPONENT ---

const BingoBoard = () => {
  const [cells, setCells] = useState<BingoCell[]>([]);
  const [isBingo, setIsBingo] = useState(false);
  const generateBoard = () => { const shuffled = [...bingoPhrases].sort(() => 0.5 - Math.random()); const selectedPhrases = shuffled.slice(0, 24); const newCells: BingoCell[] = selectedPhrases.map((text) => ({ text, selected: false, })); newCells.splice(12, 0, { text: "FREE", selected: true }); setCells(newCells); setIsBingo(false); };
  useEffect(() => { generateBoard(); }, []);
  useEffect(() => { if (cells.length === 0) return; const checkForBingo = () => { for (const combination of winningCombinations) { const isWin = combination.every((index) => cells[index].selected); if (isWin) { setIsBingo(true); return; } } }; checkForBingo(); }, [cells]);
  const handleCellClick = (index: number) => { if (isBingo || index === 12) return; const newCells = [...cells]; newCells[index].selected = !newCells[index].selected; setCells(newCells); };

  return (
    <div className="bingo-container">
      <div className="board-wrapper"> {/* Add wrapper for consistency */}
        <div className="bingo-board">
          {cells.map((cell, index) => (
            <div
              key={index}
              className={`bingo-cell ${cell.selected ? "selected" : ""} ${
                index === 12 ? "free-space" : ""
              }`}
              onClick={() => handleCellClick(index)}
            >
              <span>{cell.text}</span>
            </div>
          ))}

          {isBingo && (
            <div className="bingo-overlay">
              <div className="bingo-text">BINGO!</div>
            </div>
          )}
        </div>
      </div>

      {/* --- THE FIX IS HERE --- */}
      <button className="game-button" onClick={generateBoard}>
        New Game
      </button>
    </div>
  );
};

export default BingoBoard;