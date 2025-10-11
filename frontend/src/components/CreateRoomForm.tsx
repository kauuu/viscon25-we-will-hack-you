// src/components/CreateRoomForm.tsx

import { useState } from "react";
import "./CreateRoomForm.css";

// Define the structure of the data this form will collect
export interface NewRoomData {
  courseName: string;
  bingoTheme: string;
  lectureFile: File | null;
}

// Define the props our component will accept
interface CreateRoomFormProps {
  onCreate: (data: NewRoomData) => void;
  onClose: () => void;
}

const CreateRoomForm = ({ onCreate, onClose }: CreateRoomFormProps) => {
  const [courseName, setCourseName] = useState("");
  const [bingoTheme, setBingoTheme] = useState("Funny");
  const [lectureFile, setLectureFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLectureFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Prevent the default browser form submission
    if (!courseName.trim()) {
      setError("Please enter a course name.");
      return;
    }
    setError(null);
    onCreate({ courseName, bingoTheme, lectureFile });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Lecture Room</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="create-room-form">
          <div className="form-group">
            <label htmlFor="courseName">Course Name</label>
            <input
              id="courseName"
              type="text"
              className="lobby-input"
              placeholder="e.g., Quantum Physics 101"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="bingoTheme">Bingo Card Theme</label>
            <select
              id="bingoTheme"
              className="lobby-input"
              value={bingoTheme}
              onChange={(e) => setBingoTheme(e.target.value)}
            >
              <option value="Funny">Funny</option>
              <option value="Serious">Serious</option>
              <option value="Technical">Technical Jargon</option>
              <option value="Student Life">Student Life</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="lectureFile">Lecture Script (Optional PDF)</label>
            <input
              id="lectureFile"
              type="file"
              className="lobby-input file-input"
              accept=".pdf"
              onChange={handleFileChange}
            />
             <small>{lectureFile ? `Selected: ${lectureFile.name}` : "Upload to auto-generate bingo topics."}</small>
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="game-button create-button">
            Create & Join Room
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateRoomForm;