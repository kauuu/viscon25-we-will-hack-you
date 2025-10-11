// src/components/Clicker.tsx
import React, { useState, useRef } from 'react';
import './Clicker.css';

interface ClickerProps {
    name: string; // New prop: Name of this specific clicker
    id: string;   // New prop: Unique ID for keys in lists
}

const Clicker: React.FC<ClickerProps> = ({ name, id }) => {
    const [count, setCount] = useState<number>(0);
    const clickButtonRef = useRef<HTMLButtonElement>(null);

    const handleButtonClick = () => {
        setCount(prevCount => prevCount + 1);

        // Animation: Add and remove a class for a visual "pop" effect
        const button = clickButtonRef.current;
        if (button) {
            button.classList.remove('clicked-animation'); // Reset animation
            // Trigger reflow to restart animation (a common trick)
            void button.offsetWidth;
            button.classList.add('clicked-animation');
            // Remove the class after the animation duration (e.g., 0.2s)
            setTimeout(() => {
                button.classList.remove('clicked-animation');
            }, 200);
        }
    };

    return (
        <div className="single-clicker-card" data-id={id}>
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