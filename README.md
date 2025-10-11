# viscon25-we-will-hack-you

VISCON Hackathon 2025, We will hack you!

# Project: A bETHer Distraction

Difficulty: Medium
Stakeholder: Robert Veres

It’s Week 12 of the semester. The coffee has worn off, and the professor is explaining the fifth lemma of the day. Your focus shatters. You pull out your phone, open Instagram, and fall into the void of endless scrolling. You’re bored, disengaged, and totally alone in your distraction. After five minutes, you look up, completely lost.
What if there was a better way to get through the slow parts?
Introducing A bETHer Distraction. It transforms the passive experience of a lecture into a collective game, allowing you and your classmates to fight boredom together with a suite of light-hearted, lecture-themed mini-games and a live chat.

## Requirements:

1. A user can create a temporary room for a specific lecture. Other students can join..
   - The Core Game: Lecture Bingo: The central feature is a synchronized game of bingo.
   - The room creator (or participants) can set up a bingo card with common lecture tropes, buzzwords, or events.
   - When a player marks a square, it updates in real-time for everyone.
   - The first player to call "Bingo!" wins points for that round.
   - Clean, Mobile-First UI: The interface must be fast, simple, and designed for quick, discreet use on a phone or laptop during a lecture.

## Enhancements

    - Anonymous Live Chat: A simple, real-time chat feed where participants can comment, joke, and react to the lecture. The entire chat history is deleted when the lecture room is closed.
    - AI Bingo Card Generator: Allow the room creator to upload the lecture slides. Use extraction to automatically generate a relevant bingo card populated with keywords and concepts from the slides.
    - More Games & Tools:
       - Buzzword Bounty: A collaborative counter where the whole room tracks how many times the professor says a specific word or phrase.
       - Student Duels: Challenge another student in the room to a quick-fire quiz duel on a topic related to the course.
       - Confusion Heatmap: An anonymous "I'm lost" button. The app displays a real-time graph showing the collective confusion level of the room, turning a distraction into a useful feedback metric.
    - Gamification:
       - Persistent Leaderboard: Track points across multiple bingo rounds and games within a single lecture.
       - Achievements & Badges: Award badges for specific accomplishments.
    - Community Moderation: A simple voting system to temporarily mute or kick disruptive users from the anonymous chat to keep the vibe positive.

## Requirements: Quick Start
To start all the services, simply run:

docker compose up --build
This will build the containers and start the frontend, backend, and proxy. The application will then be available at:

Frontend: http://localhost:8080
Backend API: http://localhost:8080/api