import { useState, useEffect } from "react";
import "./BingoBoard.css";

// --- REMOVED: The hardcoded bingoPhrases array is removed ---

// --- MOCK API FUNCTION ---
// Replace the entire body of this function with your actual 'fetch' call.
const fetchBingoPhrases = async (roomId: string): Promise<string[]> => {
  const response = await fetch(`/api/board/retrieve_cards/${roomId}`);
  const data = await response.json();
  return data.phrases; 
};

// --- WINNING COMBINATIONS (UNCHANGED) ---
const winningCombinations = [
  // Rows
  [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
  // Columns
  [0, 5, 10, 15, 20], [1, 6, 11, 16, 21], [2, 7, 12, 17, 22], [3, 8, 13, 18, 23], [4, 9, 14, 19, 24],
  // Diagonals
  [0, 6, 12, 18, 24], [4, 8, 12, 16, 20],
];

// --- TYPE DEFINITION ---
type BingoCell = {
  text: string;
  selected: boolean;
};

// **NEW:** Define props interface
interface BingoBoardProps {
  roomId: string;
}

// --- COMPONENT ---

// **CHANGE 1: Accept roomId prop**
const BingoBoard = ({ roomId }: BingoBoardProps) => { 
  const [cells, setCells] = useState<BingoCell[]>([]);
  const [isBingo, setIsBingo] = useState(false);
  
  // **NEW STATE: Store fetched data**
  const [apiPhrases, setApiPhrases] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Added for loading state

  // **CHANGE 2: Update generateBoard to take phrases as an argument**
  const generateBoard = (phrases: string[]) => { 
    if (phrases.length < 24) return; // Guard against insufficient data
    
    const shuffled = [...phrases].sort(() => 0.5 - Math.random()); 
    const selectedPhrases = shuffled.slice(0, 24); 
    
    const newCells: BingoCell[] = selectedPhrases.map((text) => ({ 
      text, 
      selected: false, 
    })); 
    
    newCells.splice(12, 0, { text: "FREE", selected: true }); 
    
    setCells(newCells); 
    setIsBingo(false); 
  };
  
  // **CHANGE 3: Fetch phrases on mount or when roomId changes**
  useEffect(() => {
    const loadPhrases = async () => {
      setIsLoading(true);
      try {
        const phrases = await fetchBingoPhrases(roomId); // Pass roomId to fetch
        setApiPhrases(phrases);
      } catch (e) {
        console.error("Failed to load bingo phrases", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadPhrases();
  }, [roomId]); // Dependency on roomId

  // **NEW: Generate board when phrases are ready**
  useEffect(() => {
    if (apiPhrases.length > 0) {
      generateBoard(apiPhrases); 
    }
  }, [apiPhrases]); // Dependency on apiPhrases state
  
  // --- Check for Bingo Logic (UNCHANGED) ---
  useEffect(() => { 
    if (cells.length === 0) return; 
    const checkForBingo = () => { 
      for (const combination of winningCombinations) { 
        const isWin = combination.every((index) => cells[index].selected); 
        if (isWin) { 
          setIsBingo(true); 
          return; 
        } 
      } 
    }; 
    checkForBingo(); 
  }, [cells]);
  
  const handleCellClick = (index: number) => { 
    if (isBingo || index === 12) return; 
    const newCells = [...cells]; 
    newCells[index].selected = !newCells[index].selected; 
    setCells(newCells); 
  };
  
  // **NEW: New Game handler uses stored phrases**
  const handleNewGameClick = () => {
    generateBoard(apiPhrases);
  };
  
  if (isLoading) {
    return <div className="loading-message">Loading Bingo phrases...</div>;
  }

  if (apiPhrases.length < 24) {
      return <div className="error-message">Error: Not enough phrases loaded to play.</div>;
  }

  return (
    <div className="bingo-container">
      <div className="board-wrapper">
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

      {/* **CHANGE 4: Use the new handler** */}
      <button className="game-button" onClick={handleNewGameClick}>
        New Game
      </button>
    </div>
  );
};

export default BingoBoard;