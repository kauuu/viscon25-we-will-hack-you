import { useState, useEffect } from "react";
import type { Room } from "../App";
import "./Lobby.css";
import CreateRoomForm from "./CreateRoomForm";
import type { NewRoomData } from "./CreateRoomForm";

const memeNames = [
  "SirFartsAlot",
  "DogeWhisperer",
  "GrumpyCatFan",
  "SlipperyNoodle",
  "CaptainCrunch",
  "LeeroyJenkins",
  "OneDoesNotSimply",
  "CheezburgerCat",
  "KeyboardCat",
  "NyanCatRider",
];

const getRandomName = () => {
  const randomIndex = Math.floor(Math.random() * memeNames.length);
  return memeNames[randomIndex];
};

async function getRooms(): Promise<Room[]> {
  try {
    const response = await fetch("/api/rooms");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data.open_rooms.map((room: any) => ({
      code: room.code,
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
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [placeholderName] = useState(() => getRandomName());

  useEffect(() => {
    const fetchAndSetRooms = async () => {
      const fetchedRooms = await getRooms();
      setRooms(fetchedRooms);
    };

    fetchAndSetRooms();
    const intervalId = setInterval(fetchAndSetRooms, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const handleJoin = (room: Room) => {
    const finalUserName = userName.trim() || getRandomName();
    setError(null);
    onJoinRoom(room, finalUserName);
  };

  const handleCreateRoom = async (data: NewRoomData) => {
    const finalUserName = userName.trim() || getRandomName();

    setCreateModalOpen(false);
    setError(null);
    
    const params = new URLSearchParams();
    params.append('title', data.courseName);
    params.append('bingo_theme', data.bingoTheme);
    const url = `/api/rooms/open?${params.toString()}`;

    let requestBody: FormData | undefined = undefined;
    if (data.lectureFile) {
      requestBody = new FormData();
      requestBody.append('script_file', data.lectureFile);
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "accept": "application/json" },
        body: requestBody,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        console.error("Server validation failed:", errorData);
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const responseData = await response.json();
      
      const newRoom: Room = {
        code: responseData.room.code,
        name: responseData.room.title,
        owner: finalUserName,
      };

      onJoinRoom(newRoom, finalUserName);

    } catch (err) {
      console.error("Failed to create room:", err);
      setError("Could not create the room. The server rejected the request.");
    }
  };

  return (
    <>
      <div className="lobby-container">
        <h1 className="lobby-title">Lecture Hall</h1>
        <p className="lobby-subtitle">Join a lecture or create your own</p>

        <div className="form-section">
          <input
            type="text"
            className="lobby-input"
            placeholder={`Enter Your Name (e.g., ${placeholderName})`}
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />
        </div>

        {error && <p className="error-message">{error}</p>}

        <div className="rooms-section">
          <h2>Join an Existing Lecture</h2>
          <div className="room-list">
            {rooms.map((room) => (
              <div
                key={room.code}
                className="room-item"
                onClick={() => handleJoin(room)}
              >
                <span>{room.name}</span>
                <span>created by: {room.owner}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="create-section">
          <h2>Or Create a New One</h2>
          <button className="game-button" onClick={() => setCreateModalOpen(true)}>
            Create New Room...
          </button>
        </div>
      </div>

      {isCreateModalOpen && (
        <CreateRoomForm
          onCreate={handleCreateRoom}
          onClose={() => setCreateModalOpen(false)}
        />
      )}
    </>
  );
};

export default Lobby;