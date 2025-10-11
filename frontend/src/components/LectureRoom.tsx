// src/components/LectureRoom.tsx
import React, { useState } from 'react';
import BingoBoard from "./BingoBoard";
import BoardGameSelector from "./BoardGameSelector";
import Clicker from "./Clicker"; // Import the updated Clicker component

import "./LectureRoom.css";
// --- FIX: Using 'import type' is better for type-only imports ---
import type { Room } from "../App";

// Define a type for a single clicker instance
interface ClickerInstance {
    id: string;
    name: string;
}

interface LectureRoomProps {
<<<<<<< HEAD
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
=======
    room: Room;
    userName: string; // userName is not used in the current render, but kept in props
    onLeaveRoom: () => void;
}

const LectureRoom = ({ room, onLeaveRoom }: LectureRoomProps) => {
    const [clickers, setClickers] = useState<ClickerInstance[]>([]);
    const [newClickerName, setNewClickerName] = useState<string>('');
>>>>>>> clicker

    const handleAddClicker = () => {
        if (newClickerName.trim()) {
            const newClicker: ClickerInstance = {
                id: String(Date.now()), // Simple unique ID for now
                name: newClickerName.trim(),
            };
            setClickers(prevClickers => [...prevClickers, newClicker]);
            setNewClickerName(''); // Clear input after adding
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            handleAddClicker();
        }
    };

    return (
        <main className="lecture-room-container">
            <div className="left-panel">
                <h1>{room.name}</h1>
                <BingoBoard />
            </div>

            <div className="right-panel">
                {/* Clicker Manager Section */}
                <div className="clicker-manager-section">
                    {/* Input bar and button to add new clickers */}
                    <div className="clicker-add-form">
                        <input
                            type="text"
                            value={newClickerName}
                            onChange={(e) => setNewClickerName(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Name your new clicker"
                            aria-label="New clicker name"
                        />
                        <button onClick={handleAddClicker}>
                            Add Clicker
                        </button>
                    </div>

                    {/* Container for all created clickers, now scrollable */}
                    <div className="clickers-list-container">
                        {clickers.length === 0 ? (
                            <p className="no-clickers-message">Start by adding a clicker above!</p>
                        ) : (
                            clickers.map(clicker => (
                                <Clicker key={clicker.id} id={clicker.id} name={clicker.name} />
                            ))
                        )}
                    </div>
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