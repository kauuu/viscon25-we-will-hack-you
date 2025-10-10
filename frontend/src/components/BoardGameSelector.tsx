import { useState } from "react";
import "./BoardGameSelector.css";
import TicTacToe from "./TicTacToe";
import ConnectFour from "./ConnectFour";

type Game = 'tictactoe' | 'connectfour';

const BoardGameSelector = () => {
  const [activeGame, setActiveGame] = useState<Game>('tictactoe');

  const renderActiveGame = () => {
    switch (activeGame) {
      case 'tictactoe':
        return <TicTacToe />;
      case 'connectfour':
        return <ConnectFour />;
      default:
        return null;
    }
  };

  return (
    <div className="board-game-container">
      <div className="game-selection-controls">
        <button
          className={`game-select-button ${activeGame === 'tictactoe' ? 'active' : ''}`}
          onClick={() => setActiveGame('tictactoe')}
        >
          Tic-Tac-Toe
        </button>
        <button
          className={`game-select-button ${activeGame === 'connectfour' ? 'active' : ''}`}
          onClick={() => setActiveGame('connectfour')}
        >
          Connect Four
        </button>
      </div>
      <div className="game-display-area">
        {renderActiveGame()}
      </div>
    </div>
  );
};

export default BoardGameSelector;