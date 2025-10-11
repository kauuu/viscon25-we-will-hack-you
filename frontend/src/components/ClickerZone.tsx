// src/components/ClickerZone.tsx
import { useState } from 'react';
import Clicker from './Clicker';
import './Clicker.css';

interface ClickerItem {
    id: string;
    name: string;
}

const ClickerZone = () => {
    const [clickers, setClickers] = useState<ClickerItem[]>([]);
    const [newName, setNewName] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleAddClicker = (e: React.FormEvent) => {
        e.preventDefault();

        if (clickers.length >= 8) {
            setError('Maximum of 8 clickers reached.');
            return;
        }

        if (!newName.trim()) {
            setError('Please enter a name for the clicker.');
            return;
        }

        const newClicker: ClickerItem = {
            id: Date.now().toString(), // Simple unique ID
            name: newName.trim(),
        };

        setClickers(prevClickers => [...prevClickers, newClicker]);
        setNewName(''); // Clear the input field
        setError(null); // Clear any previous errors
    };

    return (
        <div className="clicker-zone-container">
            <form className="clicker-add-form" onSubmit={handleAddClicker}>
                <input
                    type="text"
                    placeholder="New Clicker Name..."
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    disabled={clickers.length >= 8}
                />
                <button type="submit" disabled={clickers.length >= 8}>Add</button>
            </form>
             {error && <p className="error-message clicker-error">{error}</p>}

            <div className="clickers-list-container">
                {clickers.map(clicker => (
                    <Clicker key={clicker.id} id={clicker.id} name={clicker.name} />
                ))}
            </div>
        </div>
    );
};

export default ClickerZone;