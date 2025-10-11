// src/components/LectureRoom.tsx

import BingoBoard from "./BingoBoard";
import BoardGameSelector from "./BoardGameSelector";
//import BraintrotVideo from "./BraintrotVideo";
import Clicker from "./Clicker"; // ADD: Import your Clicker component

import "./LectureRoom.css";
import type { Room } from "../App";

interface LectureRoomProps {
    room: Room;
    userName: string; // userName is not used in the current render, but kept in props
    onLeaveRoom: () => void;
}

const LectureRoom = ({ room, onLeaveRoom }: LectureRoomProps) => {
    // Define the source for your clicker game here.
    // This could also come from props if it varies per room,
    // or be a constant if it's always the same.
    const clickerGameSrc = "/path/to/your/clicker.html"; // <--- IMPORTANT: Adjust this path!

    return (
        <main className="lecture-room-container">
            <div className="left-panel">
                <h1>{room.name}</h1>
                <BingoBoard />
            </div>

            <div className="right-panel">
                <div className="clicker-wrapper"> {/* Changed class name for clarity */}
                    {/* REPLACE BraintrotVideo with Clicker */}
                    <Clicker src={clickerGameSrc} />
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