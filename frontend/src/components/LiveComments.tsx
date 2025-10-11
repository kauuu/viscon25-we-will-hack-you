import { useState, useEffect, useRef } from 'react';
import './LiveComments.css';

interface Comment {
    id: number;
    userName: string;
    message: string;
}

interface LiveCommentsProps {
    userName: string;
}

const LiveComments = ({ userName }: LiveCommentsProps) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [currentMessage, setCurrentMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [comments]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentMessage.trim()) return;

        const newComment: Comment = {
            id: Date.now(),
            userName: userName,
            message: currentMessage.trim(),
        };

        setComments(prevComments => [...prevComments, newComment]);
        setCurrentMessage('');
    };

    return (
        <div className="comments-container">
            <div className="messages-list">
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