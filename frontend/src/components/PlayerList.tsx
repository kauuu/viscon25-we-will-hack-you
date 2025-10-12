import { useState, useEffect } from 'react';
import './PlayerList.css';

// A simple list of emojis to use as avatars
const avatarEmojis = ['🧑‍🚀', '🧑‍💻', '🧑‍🎨', '🧑‍🔬', '🧑‍🎤', '🧑‍🏫', '🥷', '🕵️', '🧙', '🦸', '🤖', '🦄', '🦖', '🐙', '🐸', '🦊'];

// A simple, stable hash function to assign a consistent emoji to each player name
const getStableEmoji = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash += name.charCodeAt(i);
  }
  return avatarEmojis[hash % avatarEmojis.length];
};


async function getPlayersInRoom(roomCode: string): Promise<{nick: string, score: number, place: number}[]> {
    try {
        let playerList: {nick: string, score: number, place: number}[] = []
        const response = await fetch(`/api/rooms/getPlayers?room_code=${roomCode}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        playerList = data.player_list.map((player: any) => ({
          nick: player.player_name,
          score: player.player_score
        }));
        playerList.sort(function(a, b) {
          // Compare the 2 dates
          if (a.score > b.score) return -1;
          if (a.score < b.score) return 1;
          return 0;
        });
        for (let i = 0; i < playerList.length; i++) {
          playerList[i].place = i + 1
        }
        return playerList || [];
    } catch (error) {
        console.error("Could not fetch players:", error);
        return [];
    }
}


interface PlayerListProps {
    roomCode: string;
}

const PlayerList = ({ roomCode }: PlayerListProps) => {
    const [players, setPlayers] = useState<{nick: string, score: number, place: number}[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPlayers = async () => {
            const fetchedPlayers = await getPlayersInRoom(roomCode);
            setPlayers(fetchedPlayers);
            setIsLoading(false);
        };
        
        fetchPlayers(); // Fetch immediately on mount

        // Set up an interval to poll for new players every 5 seconds
        const intervalId = setInterval(fetchPlayers, 5000);

        // Cleanup function to clear the interval when the component unmounts
        return () => clearInterval(intervalId);
    }, [roomCode]); // Re-run effect if roomCode changes

    if (isLoading) {
        return <div>Loading players...</div>;
    }

    return (
        <div className="player-list-container">
            {players.length > 0 ? (
                players.map(player => (
                    <div key={player.nick} className="player-item">
                        <span className="player-place">{player.place}.</span>
                        <span className="player-avatar" role="img" aria-label="avatar">{getStableEmoji(player.nick)}</span>
                        <span className="player-name">{player.nick}</span>
                        <span className="gap"></span>
                        <span className="player-score">{player.score}</span>
                    </div>
                ))
            ) : (
                <div className="player-item">No other players found.</div>
            )}
        </div>
    );
};

export default PlayerList;
