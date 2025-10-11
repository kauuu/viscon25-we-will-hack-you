// src/components/Lobby.tsx

import { useState } from "react";
// --- FIX: Using 'import type' is better for type-only imports ---
import type { Room } from "../App"; 
import "./Lobby.css";

async function getRooms() {
  let rooms: Room[] = []
  await fetch("/api/rooms")
    .then((response) => response.json())
    .then((data) => {
      for (const room of data.open_rooms) {
        console.log(JSON.stringify(room))
        const newRoom: Room = { code: room.code, name: room.title, owner: room.owner_id}
        rooms.push(newRoom)
      }
    })
    return rooms;
}

// Mock data
const staticRooms: Room[] = await getRooms()
//  { id: 1, name: "CS-101: Intro to Algorithms", owner: "user123" }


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
      code: "ssfd",
      name: newRoomName.trim(),
      owner: userName
    };
    fetch("/api/rooms/open?title=" + newRoomName.trim(), {
      method: "POST",
      headers: {
        "accept": "application/json"
      }})
      .then((response) => response.json())
      .then((data) => {
        newRoom.code = data.room.code

      })
      .then(() => onJoinRoom(newRoom, userName.trim()))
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
            <div key={room.code} className="room-item" onClick={() => handleJoin(room)}>
              <span>{room.name}</span><span> created by: {room.owner}</span>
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
