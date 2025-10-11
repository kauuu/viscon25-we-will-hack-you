from pydantic import BaseModel
from typing import List
import string

class Room(BaseModel):
    code: str
    title: str
    is_open: bool
    owner_id: str

class User(BaseModel):
    id: str
    name: str

class Player(BaseModel):
    id: str
    nick: str

class BingoBoard(BaseModel):
    id: str
    round: int
    room_code: str
    user_id: str
    card_ids: List[str]

class BingoCards(BaseModel):
    id: str
    text: str
    is_selected: bool
    selected_by: str
    board_id: str

class RoomOpenRequest(BaseModel):
    title: str
    cards: List[str]
