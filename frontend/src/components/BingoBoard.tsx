import { useState, useEffect } from "react";
import Confetti from "react-confetti";
import "./BingoBoard.css";



const fetchBingoPhrases = async (roomId: string): Promise<{text: string, selected: boolean, code: string}[]> => {
  const response = await fetch(`/api/board/retrieve_cards/${roomId}`);
  const data = await response.json();
  return data.phrases.map((card: any) => ({
    text: card.text, 
    selected: card.is_selected, 
    code: card.code
  }))
};

const winningCombinations = [
  [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20], [1, 6, 11, 16, 21], [2, 7, 12, 17, 22], [3, 8, 13, 18, 23], [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24], [4, 8, 12, 16, 20],
];

type BingoCell = {
  text: string;
  selected: boolean;
  code: string;
};

interface BingoBoardProps {
  roomId: string;
}

const BingoBoard = ({ roomId }: BingoBoardProps) => {
  const [cells, setCells] = useState<BingoCell[]>([]);
  const [isBingo, setIsBingo] = useState(false);
  const [isBingoClaimed, setIsBingoClaimed] = useState(false);
  const [apiPhrases, setApiPhrases] = useState<{
    text: string, 
    selected: boolean, 
    code: string
  }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const generateBoard = (phrases: {text: string, selected: boolean}[]) => {
    if (phrases.length < 24) return;
    //const shuffled = [...phrases].sort(() => 0.5 - Math.random());
    const selectedPhrases = phrases.slice(0, 24);
    const newCells: BingoCell[] = selectedPhrases.map((phrase: any) => ({
      text: phrase.text,
      selected: phrase.selected,
      code: phrase.code
    }));
    newCells.splice(12, 0, { text: "FREE", selected: true, code: "FREE" });
    setCells(newCells);
    setIsBingo(false);
    setIsBingoClaimed(false);
  };

  var fetchedphrases: any = {}

  useEffect(() => {
  const updateBoard = () => {
      var phrases: any = fetchBingoPhrases(roomId)
      if (phrases !== fetchedphrases) {
        fetchedphrases = phrases
        var newCells: BingoCell[] = cells
        for (var i = 0; i < newCells.length; i++) {
          newCells[i].selected = phrases[i].selected
        }


      }
    };
    const intervalId = setInterval(updateBoard, 100)

    return () => clearInterval(intervalId)
  })

  useEffect(() => {
    const loadPhrases = async () => {
      setIsLoading(true);
      try {
        const phrases = await fetchBingoPhrases(roomId);
        setApiPhrases(phrases);
      } catch (e) {
        console.error("Failed to load bingo phrases", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadPhrases();

  }, [roomId]);

  useEffect(() => {

    if (apiPhrases.length > 0) {
      generateBoard(apiPhrases);
    }

  }, [apiPhrases]);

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
    if (isBingo || index === 12) return;
    const newCells = [...cells];
    newCells[index].selected = !newCells[index].selected;
    setCells(newCells);
  };
  
  const handleClaimBingo = () => {
    setIsBingoClaimed(true);
  };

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
    <>
      {isBingoClaimed && <Confetti recycle={false} numberOfPieces={400} />}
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

        <button className="game-button" onClick={handleNewGameClick}>
          New Game
        </button>
      </div>
    </>
  );
};

export default BingoBoard;
