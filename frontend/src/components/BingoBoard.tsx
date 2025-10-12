import { useState, useEffect } from "react";
import Confetti from "react-confetti";
import "./BingoBoard.css";

// Updated bingo card type to include id
type BingoCell = {
  id: string;
  text: string;
  selected: boolean;
};

interface BingoBoardProps {
  roomId: string;
}

// Updated fetch to expect cards with id and text, not just phrases
const fetchBingoCards = async (roomId: string): Promise<BingoCell[]> => {
  const response = await fetch(`/api/board/retrieve_cards/${roomId}`);
  const data = await response.json();
  // data.cards expected format: { id: string, text: string }[]
  return data.cards.map((card: { id: string; text: string }) => ({
    id: card.id,
    text: card.text,
    selected: false,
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
  const [isWonByUser, setWonByUser] = useState(false);
  const [winnerName, setWinnerName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const generateBoard = (cards: BingoCell[]) => {
    if (cards.length < 24) return;
    const shuffled = [...cards].sort(() => 0.5 - Math.random());
    const selectedCards = shuffled.slice(0, 24);
    const boardCells = selectedCards.map(({ id, text }) => ({
      id,
      text,
      selected: false,
    }));
    // Add free space cell with fixed id "free-space"
    boardCells.splice(12, 0, {
      id: "free-space",
      text: "FREE",
      selected: true,
    });
    setCells(boardCells);
    setIsBingo(false);
    setIsBingoClaimed(false);
    setWonByUser(false);
  };

  useEffect(() => {
    const loadCards = async () => {
      setIsLoading(true);
      try {
        const cards = await fetchBingoCards(roomId);
        generateBoard(cards);
      } catch (e) {
        console.error("Failed to load bingo cards", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadCards();
  }, [roomId]);

  // Polling effect fetching selected card IDs every 0.1s
  useEffect(() => {
    if (cells.length === 0 || !roomId || isBingo) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetch(
          `/api/board/retrieve_selected_cells/${roomId}`
        );
        const data = await response.json(); // Expect { selectedCardIds: string[] }
        if (Array.isArray(data.selectedCardIds)) {
          setCells((prevCells) =>
            prevCells.map((cell) =>
              cell.id === "free-space"
                ? cell // keep free space selected
                : { ...cell, selected: data.selectedCardIds.includes(cell.id) }
            )
          );
          const statusResponse = await fetch(
            `/api/board/retrieve_bingo_status/${roomId}`
          );
          const statusData = await statusResponse.json();
          setIsBingoClaimed(!statusData.is_active);
          setWinnerName(statusData.winner_name);
        }
      } catch (err) {
        // Optionally handle error
      }
    }, 100);

    return () => clearInterval(interval);
  }, [cells.length, roomId, isBingo]);

  useEffect(() => {
    if (cells.length === 0 || isBingo) return;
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
  }, [cells, isBingo]);

  const handleCellClick = (index: number) => {
    if (isBingo || cells[index].id === "free-space") return;
    const newCells = [...cells];
    newCells[index].selected = !newCells[index].selected;
    setCells(newCells);
    fetch(`/api/cards/select/${newCells[index].id}`, {
      method: "POST",
    }).catch((err) => {
      console.error("Failed to update selection", err);
      // Optionally revert UI state here
    });
    // Optionally send selection update to backend here using newCells[index].id
  };

  const handleClaimBingo = async () => {
    if (!isBingoClaimed) {
      try {
        const response = await fetch(`/api/board/claim_bingo/${roomId}`, {
          method: "POST",
        });

        if (!response.ok) {
          // If server returns error status
          throw new Error(`Server error ${response.status}`);
        }

        const data = await response.json();
        console.log(data.message);

        if (data.message.includes("already claimed")) {
          // Game already won by another player
          alert(`Bingo already claimed by another player`);
        } else {
          setWonByUser(true);
        }

        // Update local state to mark as claimed regardless to disable further claims and update UI
        setIsBingoClaimed(true);
      } catch (error) {
        console.error("Failed to claim bingo", error);
        alert("Failed to claim bingo, please try again.");
      }
    }
  };

  const handleNewGameClick = async () => {
    setIsLoading(true);

    try {
      const resetResponse = await fetch(`/api/board/reset_cards/${roomId}`, {
        method: "POST",
      });

      if (!resetResponse.ok) {
        throw new Error(`Failed to reset cards: ${resetResponse.status}`);
      }

      const cards = await fetchBingoCards(roomId);

      setCells([]);
      setIsBingoClaimed(false);
      setIsBingo(false);
      setWonByUser(false);
      setWinnerName(null), generateBoard(cards);
    } catch (err) {
      console.error("Failed to start a new game", err);
      alert("Failed to start a new game. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="loading-message">Loading Bingo cards...</div>;
  }

  if (cells.length < 25) {
    return (
      <div className="error-message">
        Error: Not enough cards loaded to play.
      </div>
    );
  }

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
                  cell.id === "free-space" ? "free-space" : ""
                }`}
                onClick={() => handleCellClick(index)}
              >
                <span>{cell.text}</span>
              </div>
            ))}

            {isBingo && !isBingoClaimed && (
              <div className="bingo-overlay claim-overlay">
                <button
                  className="claim-bingo-button"
                  onClick={handleClaimBingo}
                >
                  BINGO!
                </button>
              </div>
            )}

            {isBingoClaimed && (
              <div className="bingo-overlay">
                {isWonByUser ? (
                  <div className="bingo-text">BINGO!</div>
                ) : (
                  <div className="winner-text">
                    {winnerName ?? "Someone"} won the game!
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <button className="game-button" onClick={handleNewGameClick}>
          New Game
        </button>
      </div>
    </>
  );
};

export default BingoBoard;
