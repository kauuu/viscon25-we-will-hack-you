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
    code = Column(String, primary_key=True)
    round = Column(Integer, default = 0)
    room_code = Column(String)
    user_id = Column(String, index=True)
    card_ids = Column(JSON)


class CardDB(Base):
    __tablename__ = "cards"

    code = Column(String, primary_key=True, index=True)
    text = Column(String)
    room_id = Column(String)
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

