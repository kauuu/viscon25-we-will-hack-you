from sqlalchemy import Column, String, Boolean, Integer, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from .database import Base

class RoomDB(Base):
    __tablename__ = "rooms"

    code = Column(String, primary_key=True, index=True)
    title = Column(String)
    is_open = Column(Boolean, default=True)
    owner_id = Column(String)

    bingo_boards = relationship("BingoBoardDB", back_populates="room")
    pdf_files = relationship("PDFFileMetaDB", back_populates="room")

class UserDB(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    name = Column(String)

class BingoCardDB(Base):
    __tablename__ = "bingo_cards"

    id = Column(String, primary_key=True, index=True)
    description = Column(String)
    checked = Column(Boolean, default=False)
    checked_by = Column(String, ForeignKey("users.id"))
    checked_at = Column(DateTime)
    board_id = Column(String, ForeignKey("bingo_boards.id"))
    board = relationship("BingoBoardDB", back_populates="bingo_cards")


class BingoBoardDB(Base):
    __tablename__ = "bingo_boards"

    id = Column(String, primary_key=True, index=True)
    size = Column(Integer)
    room_code = Column(String, ForeignKey("rooms.code"))  # Foreign key to RoomDB

    # Relationship to Room
    room = relationship("RoomDB", back_populates="bingo_boards")
    bingo_cards = relationship("BingoCardDB", back_populates="board")


class PDFFileMetaDB(Base):
    __tablename__ = "pdf_files_meta"

    id = Column(String, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)

    room_code = Column(String, ForeignKey("rooms.code"))
    room = relationship("RoomDB", back_populates="pdf_files")


