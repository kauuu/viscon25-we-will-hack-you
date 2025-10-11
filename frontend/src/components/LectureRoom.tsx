import { useState } from 'react';
import BingoBoard from "./BingoBoard";
import BoardGameSelector from "./BoardGameSelector";
import Clicker from "./Clicker";
import "./LectureRoom.css";
import type { Room } from "../App";

interface ClickerInstance {
    id: string;
    name: string;
}

interface LectureRoomProps {
  room: Room; 
  userName: string;
  onLeaveRoom: () => void;
}

const LectureRoom = ({ room, userName, onLeaveRoom }: LectureRoomProps) => {
    const [clickers, setClickers] = useState<ClickerInstance[]>([]);
    const [newClickerName, setNewClickerName] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    
    const handleAddClicker = (e: React.FormEvent) => {
        e.preventDefault();
        if (clickers.length >= 4) {
            setError('Maximum of 4 clickers reached.');
            return;
        }
        if (!newClickerName.trim()) {
            setError('Please enter a name for the clicker.');
            return;
        }
        const newClicker: ClickerInstance = {
            id: String(Date.now()),
            name: newClickerName.trim(),
        };
        setClickers(prevClickers => [...prevClickers, newClicker]);
        setNewClickerName('');
        setError(null);
    };
    
    const handleDeleteClicker = (idToDelete: string) => {
        setClickers(prevClickers => prevClickers.filter(clicker => clicker.id !== idToDelete));
        setError(null);
    };

    const handleLeaveRoomClick = async () => {
        try {
            const response = await fetch(`/api/rooms/leave?room_code=${room.code}`, {
                method: "POST"
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Failed to leave the room.");
            }
            
            console.log("Successfully left the room.");
            onLeaveRoom();

        } catch (err) {
            console.error("Error leaving room:", err);
            alert("Could not leave the room. Please try again.");
        }
    };

    return (
        <main className="lecture-room-container">
            <div className="left-panel">
                <h1>{room.name}</h1>
                <BingoBoard roomId={room.code} /> 
            </div>

            <div className="right-panel">
                <div className="clicker-zone-container">
                    <form className="clicker-add-form" onSubmit={handleAddClicker}>
                        <input
                            type="text"
                            value={newClickerName}
                            onChange={(e) => setNewClickerName(e.target.value)}
                            placeholder="New Clicker Name..."
                            aria-label="New clicker name"
                            disabled={clickers.length >= 4}
                        />
                        <button type="submit" disabled={clickers.length >= 4}>
                            Add
                        </button>
                    </form>

                    {error && <p className="error-message clicker-error">{error}</p>}

                    <div className="clickers-list-container">
                        {clickers.length > 0 ? (
                            clickers.map(clicker => (
                                <Clicker
                                    key={clicker.id}
                                    id={clicker.id}
                                    name={clicker.name}
                                    onDelete={handleDeleteClicker}
                                />
                            ))
                        ) : (
                            <div className="clickers-placeholder">
                                Add a clicker to get started!
                            </div>
                        )}
                    </div>
                </div>

                <div className="games-wrapper">
                    {/* Pass the room code down */}
                    <BoardGameSelector userName={userName} roomCode={room.code} />
                </div>
            </div>

            <button onClick={handleLeaveRoomClick} className="leave-room-button">
                Leave Room
            </button>
        </main>
    );
};

export default LectureRoom;