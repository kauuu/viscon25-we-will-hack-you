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

// Predefined bingo card phrases for each theme (content is unchanged)
const bingoCardThemes: Record<string, string[]> = {
  "Funny": [
    "Someone asks a question that was just answered", "\"Can you see my screen?\"", "Awkward silence", "Pet appears on camera", "Someone is clearly eating", "\"You're on mute\"", "Someone's mic is picking up background noise", "Professor makes a dad joke", "Reference to a popular meme", "\"We'll finish this next time\"", "Someone joins the call late", "Slides are not changing", "\"Any questions?\"... followed by silence", "Someone has a distracting virtual background", "The lecture goes over time", "A phone goes off loudly", "\"As I mentioned earlier...\"", "Someone yawns visibly on camera", "A major technical difficulty occurs", "Someone forgets to mute their mic and talks", "\"Let's take a short break\"", "Professor tells a long personal story", "\"This will definitely be on the exam\"", "Someone's camera is pointed at their ceiling"
  ],
  "Serious": [
    "\"Let's circle back to that\"", "A key concept is defined", "Professor asks a rhetorical question", "\"To reiterate...\"", "A student asks a clarifying question", "Reference to the textbook", "\"For the sake of time...\"", "A historical context is provided", "The slide contains a complex diagram", "\"Moving on to the next topic...\"", "An important date is announced", "\"This is a fundamental principle\"", "Comparison between two theories", "A real-world example is used", "\"Pay close attention to this part\"", "A future lecture topic is mentioned", "Professor uses a laser pointer", "An acronym is explained", "\"The main takeaway is...\"", "A challenging problem is presented", "\"Are there any questions on that?\"", "A research paper is cited", "The learning objectives are reviewed", "\"Let's consider a case study\""
  ],
  "Technical Jargon": [
    "\"Synergy\"", "\"Paradigm shift\"", "\"Leverage\"", "\"Scalability\"", "\"Core competency\"", "\"Deep dive\"", "\"Bandwidth\"", "\"Low-hanging fruit\"", "\"Best practice\"", "\"Disruptive innovation\"", "\"Value proposition\"", "\"Move the needle\"", "\"Actionable insights\"", "\"KPI\"", "\"Agile methodology\"", "\"Cloud-native\"", "\"Microservices\"", "\"Blockchain\"", "\"Big Data\"", "\"Machine Learning\"", "\"DevOps\"", "\"Think outside the box\"", "\"Circle the wagons\"", "\"Boil the ocean\""
  ],
  "Student Life": [
    "Someone mentions coffee", "Someone talks about lack of sleep", "A deadline is mentioned", "Someone complains about tuition", "\"Is this graded?\"", "Ramen noodles are mentioned", "Someone talks about a party", "\"I haven't started the assignment yet\"", "Procrastination is discussed", "Someone is wearing pajamas", "Group project struggles", "Internship hunting is mentioned", "\"Do we need to know this for the final?\"", "Someone talks about their student loan debt", "The concept of 'free time' is mocked", "Someone is in the library", "Midterm or final exams are mentioned", "The wifi on campus is criticized", "Someone is excited for the weekend", "\"Did you do the reading?\"", "Someone needs notes from last class", "The cafeteria food is mentioned", "Stress is a key topic", "\"I'll just watch the recording later\""
  ]
};

async function getRooms(): Promise<Room[]> {
  try {
    const response = await fetch("/api/rooms");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data.open_rooms
      .filter((room: any) => room.is_open)
      .map((room: any) => ({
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
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [placeholderName] = useState(() => getRandomName());

  // Effect to check login status on component mount
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const loginResponse = await fetch("/api/login");

        if (loginResponse.ok) {
          const data = await loginResponse.json();
          setUserName(data.player.nick);
          setIsRegistered(true);
          console.log("Player already logged in:", data.player.nick);
        } else if (loginResponse.status === 404) {
          console.log("Player not registered. Waiting for user action.");
        } else {
          throw new Error("An error occurred during login check.");
        }
      } catch (err: any) {
        setError("Could not connect to the server. Please try again later.");
        console.error("Authentication check failed:", err);
      } finally {
        setIsAuthenticating(false);
      }
    };

    checkLoginStatus();
  }, []);

  // Effect for polling the room list
  useEffect(() => {
    const fetchAndSetRooms = async () => {
      const fetchedRooms = await getRooms();
      setRooms(fetchedRooms);
    };

    fetchAndSetRooms();
    const intervalId = setInterval(fetchAndSetRooms, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const registerIfNeeded = async (): Promise<string | null> => {
    if (isRegistered) {
      return userName;
    }

    const nameToRegister = userName.trim() || placeholderName;
    if (!nameToRegister) {
      setError("Please provide a name to join or create a room.");
      return null;
    }

    const requestPayload = {
        title: data.courseName,
        cards: themeCards,
    };

    try {
      const response = await fetch(`/api/register?nick=${encodeURIComponent(nameToRegister)}`, {
        method: "POST",
      });


      if (!response.ok) {
        if (response.status === 403) {
          console.log("Player already registered on the backend. Syncing state.");
          setIsRegistered(true);
          const loginResponse = await fetch("/api/login");
          if (loginResponse.ok) {
              const data = await loginResponse.json();
              setUserName(data.player.nick);
              return data.player.nick;
          }
        }
        throw new Error("Registration failed. Please try a different name or refresh.");
      }
      
      const data = await response.json();
      const registeredName = data.player.nick;
      setUserName(registeredName);
      setIsRegistered(true);
      console.log("Player registered successfully:", registeredName);
      return registeredName;
    } catch (err: any) {
      setError(err.message);
      console.error(err);
      return null;
    }
  };


  const handleJoin = async (room: Room) => {
    setError(null);
    const finalUserName = await registerIfNeeded();
    if (!finalUserName) return; // Stop if registration fails

    try {
      const response = await fetch(`/api/rooms/join?room_code=${room.code}`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to join the room on the server.");
      }

      console.log(`Successfully joined room ${room.code} on server.`);
      onJoinRoom(room, finalUserName);

    } catch (err: any) {
      setError(err.message);
      console.error(err);
    }
  };

  const handleCreateRoom = async (data: NewRoomData) => {
    setCreateModalOpen(false);
    setError(null);

    const finalUserName = await registerIfNeeded();
    if (!finalUserName) return; // Stop if registration fails

    const themeCards = bingoCardThemes[data.bingoTheme] || bingoCardThemes["Funny"];
    if (themeCards.length < 24) {
        setError("Selected theme does not have enough phrases for a bingo card.");
        return;
    }
    const requestPayload = { title: data.courseName, cards: themeCards };

    try {
      const createResponse = await fetch('/api/rooms/open', {
        method: "POST",
        headers: { "Content-Type": "application/json", "accept": "application/json" },
        body: JSON.stringify(requestPayload),
      });

      if (!createResponse.ok) {
        const errorData = await createResponse.json().catch(() => null);
        console.error("Server validation failed:", errorData);
        throw new Error(`Server responded with status: ${createResponse.status}`);
      }
      const responseData = await createResponse.json();

      const joinResponse = await fetch(`/api/rooms/join?room_code=${responseData.room.code}`, { method: "POST" });
      if (!joinResponse.ok) {
        throw new Error("Created room but failed to join it.");
      }
      
      const newRoom: Room = {
        code: responseData.room.code,
        name: responseData.room.title,
        owner: finalUserName,
      };
      onJoinRoom(newRoom, finalUserName);

    } catch (err) {
      console.error("Failed to create and join room:", err);
      setError("Could not create the room. The server might be down.");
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
            placeholder={isAuthenticating ? "Authenticating..." : `Enter Your Name (e.g., ${placeholderName})`}
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            disabled={isAuthenticating}
          />
        </div>

        {error && <p className="error-message">{error}</p>}

        <div className="rooms-section">
          <h2>Join an Existing Lecture</h2>
          <div className="room-list">
            {rooms.length > 0 ? (
                rooms.map((room) => (
              <div
                key={room.code}
                className="room-item"
                onClick={() => handleJoin(room)}
              >
                <span>{room.name}</span>
              </div>
            ))
            ) : (
                <p>No active rooms found. Why not create one?</p>
            )}
          </div>
        </div>

        <div className="create-section">
          <h2>Or Create a New One</h2>
          <button className="game-button" onClick={() => setCreateModalOpen(true)} disabled={isAuthenticating}>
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