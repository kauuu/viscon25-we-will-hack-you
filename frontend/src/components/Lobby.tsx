// src/components/Lobby.tsx

import { useState } from "react";
// --- FIX: Using 'import type' is better for type-only imports ---
import type { Room } from "../App"; 
import "./Lobby.css";

// Mock data
const staticRooms: Room[] = [
  { id: 1, name: "CS-101: Intro to Algorithms" },
  { id: 2, name: "PHY-240: Quantum Mechanics" },
  { id: 3, name: "HIST-300: The Roman Empire" },
];

interface LobbyProps {
  onJoinRoom: (room: Room, userName: string) => void;
}

const Lobby = ({ onJoinRoom }: LobbyProps) => {
  const [userName, setUserName] = useState("");
  const [newRoomName, setNewRoomName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleJoin = (room: Room) => {
    if (!userName.trim()) {
      setError("Please enter your name before joining a room.");
      return;
    }
    setError(null);
    onJoinRoom(room, userName.trim());
  };
  
  const handleCreate = () => {
    if (!userName.trim()) {
      setError("Please enter your name before creating a room.");
      return;
    }
    if (!newRoomName.trim()) {
      setError("Please enter a name for your new lecture room.");
      return;
    }
    setError(null);
    const newRoom: Room = {
      id: Date.now(),
      name: newRoomName.trim(),
    };
    onJoinRoom(newRoom, userName.trim());
  };

  return (
    <div className="lobby-container">
      <h1 className="lobby-title">Lecture Hall</h1>
      <p className="lobby-subtitle">Join a lecture or create your own</p>

      <div className="form-section">
        <input
          type="text"
          className="lobby-input"
          placeholder="Enter Your Name..."
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />
      </div>
      
      {error && <p className="error-message">{error}</p>}

      <div className="rooms-section">
        <h2>Join an Existing Lecture</h2>
        <div className="room-list">
          {staticRooms.map((room) => (
            <div key={room.id} className="room-item" onClick={() => handleJoin(room)}>
              <span>{room.name}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="create-section">
        <h2>Or Create a New One</h2>
        <div className="create-form">
          <input
            type="text"
            className="lobby-input"
            placeholder="New Lecture Name..."
            value={newRoomName}
            onChange={(e) => setNewRoomName(e.target.value)}
          />
          <button className="game-button" onClick={handleCreate}>
            Create & Join
          </button>
        </div>
      </div>
    </div>
  );
};

export default Lobby;