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

