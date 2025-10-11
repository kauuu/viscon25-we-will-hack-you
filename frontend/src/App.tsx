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
  const [userName, setUserName] = useState<string>("");

  const handleJoinRoom = (room: Room, name: string) => {
    setUserName(name);
    setCurrentRoom(room);
  };

  const handleLeaveRoom = () => {
    setCurrentRoom(null);
    setUserName(""); // It's good practice to clear the name on leave
  };

  return (
    <div className="app-container">
      {!currentRoom ? (
        <Lobby onJoinRoom={handleJoinRoom} />
      ) : (
        <LectureRoom room={currentRoom} userName={userName} onLeaveRoom={handleLeaveRoom} />
      )}
    </div>
  );
};

export default App;
