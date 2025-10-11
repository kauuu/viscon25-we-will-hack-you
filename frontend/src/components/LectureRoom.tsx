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

const LectureRoom = ({ room, onLeaveRoom, userName }: LectureRoomProps) => {
    const [clickers, setClickers] = useState<ClickerInstance[]>([]);
    const [newClickerName, setNewClickerName] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    
    const handleAddClicker = (e: React.FormEvent) => {
        e.preventDefault();

        if (clickers.length >= 8) {
            setError('Maximum of 8 clickers reached.');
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
                            disabled={clickers.length >= 8}
                        />
                        <button type="submit" disabled={clickers.length >= 8}>
                            Add
                        </button>
                    </form>

                    {error && <p className="error-message clicker-error">{error}</p>}

                    <div className="clickers-list-container">
                        {clickers.map(clicker => (
                            <Clicker key={clicker.id} id={clicker.id} name={clicker.name} />
                        ))}
                    </div>
                </div>

                <div className="games-wrapper">
                    <BoardGameSelector userName={userName} />
                </div>
            </div>

            <button onClick={onLeaveRoom} className="leave-room-button">
                Leave Room
            </button>
        </main>
    );
};

export default LectureRoom;