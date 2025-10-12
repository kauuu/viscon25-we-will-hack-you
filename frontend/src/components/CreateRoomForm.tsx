import React, { useState, useEffect } from "react";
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
  isAIGenerating?: boolean;
}

const CreateRoomForm: React.FC<CreateRoomFormProps> = ({
  onCreate,
  onClose,
  isLoading = false,
  isAIGenerating = false,
}) => {
  const [courseName, setCourseName] = useState("");
  const [bingoTheme, setBingoTheme] = useState("Funny");
  const [lectureFile, setLectureFile] = useState<File | undefined>(undefined);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [progress, setProgress] = useState(0);

  // Dynamic loading messages and progress simulation for AI generation
  useEffect(() => {
    if (!isAIGenerating) {
      setProgress(0);
      setLoadingMessage("");
      return;
    }

    const messages = [
      "🤖 AI analyzing your PDF...",
      "🧠 Extracting key concepts...",
      "🎯 Generating bingo cards...",
      "✨ Almost ready...",
    ];

    let messageIndex = 0;
    let progressValue = 0;

    const messageInterval = setInterval(() => {
      setLoadingMessage(messages[messageIndex]);
      messageIndex = (messageIndex + 1) % messages.length;
    }, 1000);

    const progressInterval = setInterval(() => {
      progressValue += Math.random() * 20 + 10; // Random progress increments
      if (progressValue > 90) progressValue = 90; // Don't reach 100% until actually done
      setProgress(Math.min(progressValue, 90));
    }, 300);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, [isAIGenerating]);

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
              onChange={(e) => {
                setBingoTheme(e.target.value);
                // Clear PDF file when switching away from AI theme
                if (e.target.value !== "AI") {
                  setLectureFile(undefined);
                }
              }}
              disabled={isLoading}
            >
              <option value="Funny">Funny</option>
              <option value="AI">AI</option>
              <option value="Education">Education</option>
              <option value="Technical Jargon">Technical Jargon</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="lectureFile">
              Lecture PDF{" "}
              {bingoTheme === "AI" ? "(required for AI)" : "(AI only)"}
            </label>
            <input
              id="lectureFile"
              type="file"
              accept=".pdf"
              className="file-input"
              onChange={(e) => setLectureFile(e.target.files?.[0])}
              disabled={isLoading || bingoTheme !== "AI"}
            />
            <small>
              {bingoTheme === "AI"
                ? "Upload a PDF to extract keywords and generate AI-powered bingo cards."
                : "PDF upload is only available when AI theme is selected."}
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

        {/* 🤖 AI Loading Overlay - Only for AI generation */}
        {isAIGenerating && (
          <div className="ai-loading-overlay">
            <div className="ai-loading-content">
              {/* Minimalistic AI Spinner */}
              <div className="ai-spinner">
                <div className="ai-ring"></div>
                <div className="ai-dot"></div>
              </div>

              {/* Progress Bar */}
              <div className="ai-progress-container">
                <div className="ai-progress-bar">
                  <div
                    className="ai-progress-fill"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="ai-progress-text">{Math.round(progress)}%</div>
              </div>

              {/* Dynamic Loading Message */}
              <div className="ai-loading-message">
                <p>{loadingMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* 🌀 Simple Loading Overlay - For regular loading */}
        {isLoading && !isAIGenerating && (
          <div className="loading-overlay">
            <div className="spinner"></div>
            <p>Creating...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateRoomForm;
