// Clicker.tsx
import React from 'react';
import './Clicker.css'; // Still import your CSS file

// Define the props interface for type safety
interface ClickerProps {
    src: string; // The URL of the content to embed in the iframe
}

const Clicker: React.FC<ClickerProps> = ({ src }) => {
    return (
        <div className="clicker-container">
            <iframe
                src={src}
                title="Clicker Game" // Always provide a title for iframes for accessibility
                allowFullScreen // Allows the iframe content to go full screen
            ></iframe>
        </div>
    );
};

export default Clicker;