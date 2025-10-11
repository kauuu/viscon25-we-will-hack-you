import { useState } from "react";
import "./BoardGameSelector.css";
import TicTacToe from "./TicTacToe";
import ConnectFour from "./ConnectFour";
import LiveComments from "./LiveComments";
import PlayerList from "./PlayerList"; // Import the new component

type Game = 'tictactoe' | 'connectfour' | 'comments' | 'playerlist'; // Add 'playerlist'

interface BoardGameSelectorProps {
  userName: string;
  roomCode: string; // Add roomCode to props
}

const BoardGameSelector = ({ userName, roomCode }: BoardGameSelectorProps) => {
  const [activeGame, setActiveGame] = useState<Game>('comments');

  const renderActiveGame = () => {
    switch (activeGame) {
      case 'comments':
        return <LiveComments userName={userName} />;
      case 'playerlist': // Add the new case
        return <PlayerList roomCode={roomCode} />;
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
          className={`game-select-button ${activeGame === 'comments' ? 'active' : ''}`}
          onClick={() => setActiveGame('comments')}
        >
          Live Comments
        </button>
        <button
          className={`game-select-button ${activeGame === 'playerlist' ? 'active' : ''}`}
          onClick={() => setActiveGame('playerlist')}
        >
          Player List
        </button>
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