from sqlalchemy import Column, String, Boolean, Integer, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from .database import Base
import string

class RoomDB(Base):
    __tablename__ = "rooms"

    code = Column(String, primary_key=True, index=True)
    title = Column(String)
    is_open = Column(Boolean, default=True)
    owner_id = Column(String)

    bingo_boards = relationship("BingoBoardDB", back_populates="room")
    pdf_files = relationship("PDFFileMetaDB", back_populates="room")

class BingoCardDB(Base):
    __tablename__ = "bingo_cards"

    id = Column(String, primary_key=True, index=True)
    description = Column(String)
    checked = Column(Boolean, default=False)
    checked_by = Column(String, ForeignKey("users.id"))
    checked_at = Column(DateTime)
    board_id = Column(String, ForeignKey("bingo_boards.id"))
    board = relationship("BingoBoardDB", back_populates="bingo_cards")


class PDFFileMetaDB(Base):
    __tablename__ = "pdf_files_meta"

    id = Column(String, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)

    room_code = Column(String, ForeignKey("rooms.code"))
    room = relationship("RoomDB", back_populates="pdf_files")


class BoardDB(Base):
    __tablename__ = "boards"

    code = Column(String, primary_key=True, index=True)
    size = Column(Integer)
    room_id = Column(String)
    bingo_cards = Column(JSON(), default=lambda: [
  "\"Can you see my screen?\"",
  "Someone's mic is unmuted",
  "\"Let's circle back to that\"",
  "Painfully awkward silence",
  "\"You're breaking up a bit\"",
  "Someone joins the call late",
  "\"...synergy...\"",
  "Presenter reads slide word-for-word",
  "\"Moving forward...\"",
  "Someone has a virtual background",
  "\"Just to piggyback on that...\"",
  "Cat or Dog appears on camera",
  "Someone mentions \"the new normal\"",
  "\"Let's take this offline\"",
  "\"Touch base\"",
  "An irrelevant question is asked",
  "\"It is what it is\"",
  "Someone is clearly eating",
  "\"Low-hanging fruit\"",
  "\"At the end of the day...\"",
  "You hear an echo",
  "Someone uses a reaction emoji",
  "\"Does that make sense?\"",
  "Someone complains about Mondays",
  "\"Think outside the box\"",
  "Presenter can't find the 'share' button",
  "Someone is driving during the call",
  "\"Win-win situation\"",
  "You hear a baby or child",
  "Someone has a technical issue"
])
    
    # Relationship to Room
    # room = relationship("RoomDB", back_populates="bingo_boards")
    # bingo_cards = relationship("BingoCardDB", back_populates="board")

class PlayerDB(Base):
    __tablename__ = "player"

    id = Column(String, primary_key=True, index=True)
    nick = Column(String)

class PlayerInRoom(Base):
    __tablename__ = "player_in_room"
    
    room_id = Column(String, primary_key=True, index=True)
    player_id = Column(String, primary_key=True)

class PDFFileMetaDB(Base):
    __tablename__ = "pdf_files_meta"

    id = Column(String, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)

    room_code = Column(String, ForeignKey("rooms.code"))
    room = relationship("RoomDB", back_populates="pdf_files")
