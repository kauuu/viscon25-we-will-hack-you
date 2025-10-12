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

    # bingo_boards = relationship("BingoBoardDB", back_populates="room")
    # pdf_files = relationship("PDFFileMetaDB", back_populates="room")

# class BingoCardDB(Base):
#     __tablename__ = "bingo_cards"

#     id = Column(String, primary_key=True, index=True)
#     description = Column(String)
#     checked = Column(Boolean, default=False)
#     checked_by = Column(String, ForeignKey("users.id"))
#     checked_at = Column(DateTime)
#     board_id = Column(String, ForeignKey("bingo_boards.id"))
#     board = relationship("BingoBoardDB", back_populates="bingo_cards")


class BoardDB(Base):
    __tablename__ = "boards"

    code = Column(String, primary_key=True, index=True)
    size = Column(Integer)
    room_id = Column(String)
    winner_id = Column(String, default=None)
    winner_name = Column(String, default=None)
    is_active = Column(Boolean, default=True)


class CardDB(Base):
    __tablename__ = "cards"

    code = Column(String, primary_key=True, index=True)
    text = Column(String)
    board_id = Column(String)
    is_selected = Column(Boolean, default=False)
    selected_by = Column(String, default=None)


class PlayerDB(Base):
    __tablename__ = "player"

    id = Column(String, primary_key=True, index=True)
    nick = Column(String)

class PlayerInRoomDB(Base):
    __tablename__ = "player_in_room"
    
    room_code = Column(String, 
                       primary_key=True, 
                       index=True)
    player_id = Column(String,
                       primary_key=True)
    score =     Column(Integer, 
                       default=0)

class PDFFileMetaDB(Base):
    __tablename__ = "pdf_files_meta"

    id = Column(String, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)

    room_code = Column(String, ForeignKey("rooms.code"))
    # room = relationship("RoomDB", back_populates="pdf_files")

class MessagesDB(Base):
    __tablename__ = "messages"

    id = Column(String, primary_key=True)
    room_code = Column(String)
    player_nick = Column(String)
    message = Column(String)
    time_stamp = Column(DateTime)
