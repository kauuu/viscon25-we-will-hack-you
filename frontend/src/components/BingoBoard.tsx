import { useState, useEffect, useRef } from "react";
import Confetti from "react-confetti";
import "./BingoBoard.css";

type BingoCell = {
  id: string;
  text: string;
  selected: boolean;
};

interface BingoBoardProps {
  roomId: string;
}

const fetchBingoPhrases = async (roomId: string): Promise<BingoCell[]> => {
  const response = await fetch(`/api/board/retrieve_board/${roomId}`);
  const data = await response.json();
  // Each phrase includes a unique card id
  return data.cards.map((card: any) => ({
    id: card.code,
    text: card.text,
    selected: card.is_selected,
  }));
};

const winningCombinations = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

const BingoBoard = ({ roomId }: BingoBoardProps) => {
  const [cells, setCells] = useState<BingoCell[]>([]);
  const [isBingo, setIsBingo] = useState(false);
  const [isBingoClaimed, setIsBingoClaimed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const ws = useRef<WebSocket | null>(null);

  // Load initial board
  useEffect(() => {
    const loadBoard = async () => {
      setIsLoading(true);
      try {
        const phrases = await fetchBingoPhrases(roomId);
        const newCells = [...phrases];
        newCells.splice(12, 0, { id: "FREE", text: "FREE", selected: true });
        setCells(newCells);
      } catch (e) {
        console.error("Failed to load bingo board", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadBoard();
  }, [roomId]);

  // WebSocket connection
  useEffect(() => {
    if (!roomId) return;
    const socket = new WebSocket(`ws://${window.location.host}/ws/bingo/${roomId}`);
    ws.current = socket;

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "card_update") {
        setCells((prevCells) =>
          prevCells.map((cell) =>
            cell.id === data.card_code ? { ...cell, selected: data.is_selected } : cell
          )
        );
      }
    };

    socket.onclose = () => console.log("WebSocket closed");
    socket.onerror = (err) => console.error("WebSocket error:", err);

    return () => socket.close();
  }, [roomId]);

  // Check for bingo
  useEffect(() => {
    if (cells.length === 0 || isBingo) return;
    for (const combination of winningCombinations) {
      if (combination.every((i) => cells[i]?.selected)) {
        setIsBingo(true);
        break;
      }
    }
  }, [cells, isBingo]);

  // Handle click
  const handleCellClick = async (index: number) => {
    const cell = cells[index];
    if (!cell || cell.id === "FREE" || isBingo) return;

    try {
      const action = cell.selected ? "deselect" : "select";
      await fetch(`/api/cards/${action}/${cell.id}`, { method: "POST" });
    } catch (e) {
      console.error("Failed to update card:", e);
    }
  };

  const handleClaimBingo = () => setIsBingoClaimed(true);

  if (isLoading) return <div className="loading-message">Loading Bingo board...</div>;

  return (
    <>
      {isBingoClaimed && <Confetti recycle={false} numberOfPieces={400} />}
      <div className="bingo-container">
        <div className="board-wrapper">
          <div className="bingo-board">
            {cells.map((cell, index) => (
              <div
                key={cell.id}
                className={`bingo-cell ${cell.selected ? "selected" : ""} ${
                  cell.id === "FREE" ? "free-space" : ""
                }`}
                onClick={() => handleCellClick(index)}
              >
                <span>{cell.text}</span>
              </div>
            ))}
            {isBingo && !isBingoClaimed && (
              <div className="bingo-overlay claim-overlay">
                <button className="claim-bingo-button" onClick={handleClaimBingo}>
                  BINGO!
                </button>
              </div>
            )}
            {isBingoClaimed && (
              <div className="bingo-overlay">
                <div className="bingo-text">BINGO!</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default BingoBoard;
