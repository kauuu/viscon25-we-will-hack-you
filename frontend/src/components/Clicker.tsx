import React, { useState, useRef } from 'react';
import './Clicker.css';

interface ClickerProps {
    id: string;
    name: string;
    onDelete: (id: string) => void;
}

const Clicker: React.FC<ClickerProps> = ({ name, id, onDelete }) => {
    const [count, setCount] = useState<number>(0);
    const clickButtonRef = useRef<HTMLButtonElement>(null);

    const handleButtonClick = () => {
        setCount(prevCount => prevCount + 1);

        const button = clickButtonRef.current;
        if (button) {
            button.classList.remove('clicked-animation');
            void button.offsetWidth;
            button.classList.add('clicked-animation');
            setTimeout(() => {
                button.classList.remove('clicked-animation');
            }, 200);
        }
    };
    
    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete(id);
    };

    return (
        <div className="single-clicker-card" data-id={id}>
            <button className="delete-button" onClick={handleDeleteClick}>
                &times;
            </button>
            <div className="clicker-header">
                <h3>{name}</h3>
            </div>
            <div className="clicker-display">
                <p className="click-count">{count}</p>
            </div>
            <button
                ref={clickButtonRef}
                onClick={handleButtonClick}
                className="click-button"
            >
                Click Me!
            </button>
        </div>
    );
};

export default Clicker;