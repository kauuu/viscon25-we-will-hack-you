// src/App.tsx

import { useState } from "react";
import "./App.css";
import Lobby from "./components/Lobby";
import LectureRoom from "./components/LectureRoom";

// Define a type for our Room object
export type Room = {
  code: string;
  name: string;
  owner: string;
};

const App = () => {
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);

  const handleJoinRoom = (room: Room, name: string) => {
    setCurrentRoom(room);
  };

  const handleLeaveRoom = () => {
    setCurrentRoom(null);
  };

  return (
    <div className="app-container">
      {!currentRoom ? (
        <Lobby onJoinRoom={handleJoinRoom} />
      ) : (
        <LectureRoom room={currentRoom} onLeaveRoom={handleLeaveRoom} />
      )}
    </div>
  );
};

export default App;
