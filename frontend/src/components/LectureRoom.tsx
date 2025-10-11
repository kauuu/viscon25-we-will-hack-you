// src/components/LectureRoom.tsx

import BingoBoard from "./BingoBoard";
import BoardGameSelector from "./BoardGameSelector";
import BraintrotVideo from "./BraintrotVideo";
import "./LectureRoom.css";
// --- FIX: Using 'import type' is better for type-only imports ---
import type { Room } from "../App";

interface LectureRoomProps {
  room: Room; 
  userName: string;
  onLeaveRoom: () => void;
}

const LectureRoom = ({ room, onLeaveRoom }: LectureRoomProps) => {
  return (
    // --- FIX: Changed className to match CSS file for clarity ---
    <main className="lecture-room-container">
      <div className="left-panel">
        <h1>{room.name}</h1>
        <BingoBoard roomId={room.code} /> 
      </div>

      <div className="right-panel">
        <div className="video-wrapper">
          <BraintrotVideo />
        </div>
        <div className="games-wrapper">
          <BoardGameSelector />
        </div>
      </div>

      <button onClick={onLeaveRoom} className="leave-room-button">
        Leave Room
      </button>
    </main>
  );
};

export default LectureRoom;