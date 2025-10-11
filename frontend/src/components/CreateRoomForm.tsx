import React, { useState } from "react";
import "./CreateRoomForm.css";

export interface NewRoomData {
  courseName: string;
  bingoTheme: string;
  lectureFile?: File;
}

interface CreateRoomFormProps {
  onCreate: (data: NewRoomData) => void;
  onClose: () => void;
  isLoading?: boolean;
}

const CreateRoomForm: React.FC<CreateRoomFormProps> = ({
  onCreate,
  onClose,
  isLoading = false,
}) => {
  const [courseName, setCourseName] = useState("");
  const [bingoTheme, setBingoTheme] = useState("Funny");
  const [lectureFile, setLectureFile] = useState<File | undefined>(undefined);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({ courseName, bingoTheme, lectureFile });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Create a New Room</h2>
          <button
            className="close-button"
            onClick={onClose}
            disabled={isLoading}
          >
            &times;
          </button>
        </div>

        <form className="create-room-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="courseName">Course Name</label>
            <input
              id="courseName"
              type="text"
              className="lobby-input"
              placeholder="Enter course name"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="bingoTheme">Bingo Theme</label>
            <select
              id="bingoTheme"
              className="lobby-input"
              value={bingoTheme}
              onChange={(e) => setBingoTheme(e.target.value)}
              disabled={isLoading}
            >
              <option value="Funny">Funny</option>
              <option value="AI">AI</option>
              <option value="Education">Education</option>
              <option value="Random">Random</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="lectureFile">Lecture PDF (optional)</label>
            <input
              id="lectureFile"
              type="file"
              accept=".pdf"
              className="file-input"
              onChange={(e) => setLectureFile(e.target.files?.[0])}
              disabled={isLoading}
            />
            <small>
              If provided, keywords will be extracted to create unique bingo
              cards.
            </small>
          </div>

          <button
            type="submit"
            className="create-button game-button"
            disabled={isLoading}
          >
            {isLoading ? "Creating..." : "Create Room"}
          </button>
        </form>

        {/* 🌀 Overlay spinner */}
        {isLoading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
            <p>Generating cards...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateRoomForm;
