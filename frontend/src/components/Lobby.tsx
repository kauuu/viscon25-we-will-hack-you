import { useState, useEffect } from "react";
import type { Room } from "../App";
import "./Lobby.css";

async function getRooms(): Promise<Room[]> {
  try {
    const response = await fetch("/api/rooms");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data.open_rooms.map((room: any) => ({
      id: room.code,
      name: room.title,
      owner: room.owner_id,
    }));
  } catch (error) {
    console.error("Could not fetch rooms:", error);
    return [];
  }
}

interface LobbyProps {
  onJoinRoom: (room: Room, userName: string) => void;
}

const Lobby = ({ onJoinRoom }: LobbyProps) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [userName, setUserName] = useState("");
  const [newRoomName, setNewRoomName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAndSetRooms = async () => {
      const fetchedRooms = await getRooms();
      setRooms(fetchedRooms);
    };

    fetchAndSetRooms();

    const intervalId = setInterval(fetchAndSetRooms, 3000);

    return () => clearInterval(intervalId);
  }, []);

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
      owner: userName,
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
<<<<<<< HEAD
          {rooms.map((room) => (
            <div
              key={room.id}
              className="room-item"
              onClick={() => handleJoin(room)}
            >
              <span>{room.name}</span>
              <span>created by: {room.owner}</span>
=======
          {staticRooms.map((room) => (
            <div key={room.code} className="room-item" onClick={() => handleJoin(room)}>
              <span>{room.name}</span><span> created by: {room.owner}</span>
>>>>>>> mabel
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
