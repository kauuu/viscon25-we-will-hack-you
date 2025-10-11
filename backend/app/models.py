from sqlalchemy import Column, String, Boolean, Integer, JSON
from .database import Base
import string

class RoomDB(Base):
    __tablename__ = "rooms"

    code = Column(String, primary_key=True, index=True)
    title = Column(String)
    is_open = Column(Boolean, default=True)
    owner_id = Column(String)

class BoardDB(Base):
    __tablename__ = "boards"

    code = Column(String, primary_key=True, index=True)
    size = Column(Integer)
    room_id = Column(String)

class CardDB(Base):
    __tablename__ = "cards"

    code = Column(String, primary_key=True, index=True)
    text = Column(String)
    board_id = Column(String)
    is_selected = Column(Boolean, default=True)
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

