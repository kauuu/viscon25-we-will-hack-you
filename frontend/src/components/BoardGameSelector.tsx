import { useState } from "react";
import "./BoardGameSelector.css";
import TicTacToe from "./TicTacToe";
import ConnectFour from "./ConnectFour";
import LiveComments from "./LiveComments";

type Game = 'tictactoe' | 'connectfour' | 'comments';

interface BoardGameSelectorProps {
  userName: string;
}

const BoardGameSelector = ({ userName }: BoardGameSelectorProps) => {
  const [activeGame, setActiveGame] = useState<Game>('comments');

  const renderActiveGame = () => {
    switch (activeGame) {
      case 'comments':
        return <LiveComments userName={userName} />;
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
        <button
          className={`game-select-button ${activeGame === 'comments' ? 'active' : ''}`}
          onClick={() => setActiveGame('comments')}
        >
          Live Comments
        </button>
      </div>
      <div className="game-display-area">
        {renderActiveGame()}
      </div>
    </div>
  );
};

export default BoardGameSelector;