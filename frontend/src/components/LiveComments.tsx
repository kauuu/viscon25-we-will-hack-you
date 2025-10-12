import { useState, useEffect, useRef } from 'react';
import './LiveComments.css';

const fetchMessages = async (roomId: string): Promise<Comment[]> => {
  const response = await fetch("/api/messages/get?room_code=" + roomId);
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }
  const data = await response.json();
  return data.messages.map( (message: any) => ({
    id: message.id,
    userName: message.player_nick,
    message: message.message,
    time_stamp: message.time_stamp
  })).sort((a: Comment, b: Comment) => {
    if (a.time_stamp < b.time_stamp) {return -1;}
    if (a.time_stamp > b.time_stamp) {return 1;}
  })
}


const postMessage = async (roomId: string, message: string): Promise<Comment> => {
  const response = await fetch("/api/post-message?room_code=" + roomId, {
    method: "POST",
    headers: { "Content-Type": "application/json", "accept": "application/json" },
    body: JSON.stringify({message: message})
  });
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }
  const data = await response.json()
  const newMessage: Comment = {
    id: data.message.id,
    userName: data.message.player_nick,
    message: data.message.message,
    time_stamp: data.message.time_stamp
  }
  return newMessage
}





interface Comment {
    id: string;
    userName: string;
    message: string;
    time_stamp: Date;
}

interface LiveCommentsProps {
    roomId: string;
}

const LiveComments = ({ roomId }: LiveCommentsProps) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [currentMessage, setCurrentMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        var scrollyDiv = document.getElementById("chat-container")
        if (scrollyDiv !== null) {
          scrollyDiv.scrollTop = scrollyDiv?.scrollHeight
        }
    };


    useEffect(() => {
        const newCommentsList = async () => {
          var newComments: Comment[] = await fetchMessages(roomId)
          if (comments !== newComments) {
            setComments(newComments)
          }
        }

        const intervalId = setInterval(newCommentsList, 250)

        return () => clearInterval(intervalId)
    })

    useEffect(() => {
        scrollToBottom();
    }, [setComments]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentMessage.trim()) return;

        const newComment: Comment = await postMessage(roomId, currentMessage.trim())

        setComments(prevComments => [...prevComments, newComment]);
        setCurrentMessage('');
    };

    return (
        <div className="comments-container">
            <div id="chat-container" className="messages-list">
                {comments.map(comment => (
                    <div key={comment.id} className="message-item">
                        <span className="message-author">{comment.userName}:</span>
                        <p className="message-text">{comment.message}</p>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form className="comment-form" onSubmit={handleSendMessage}>
                <input
                    type="text"
                    className="lobby-input"
                    placeholder="Type a comment..."
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                />
                <button type="submit" className="game-button">Send</button>
            </form>
        </div>
    );
};

export default LiveComments;
