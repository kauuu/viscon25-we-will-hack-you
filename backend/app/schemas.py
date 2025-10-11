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
<<<<<<< HEAD
<<<<<<< Updated upstream
=======

class Player(BaseModel):
    id: str
    nick: str
=======
>>>>>>> main

class BingoBoard(BaseModel):
    id: str
    size: int
    room_code: str
    bingo_cards: List[str]

class BingoCards(BaseModel):
    id: str
<<<<<<< HEAD
    text: str
>>>>>>> Stashed changes
=======
    text: str
>>>>>>> main
