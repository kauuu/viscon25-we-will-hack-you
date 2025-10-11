from pydantic import BaseModel
from datetime import datetime
from typing import List
import string

class Room(BaseModel):
    code: str
    title: str # lecture title
    is_open: bool
    owner_id: str

class User(BaseModel):
    id: str
    name: str

class BingoCards(BaseModel):
    id: str
    text: str

class BingoBoard(BaseModel):
    id: str
    size: int
    room_code: str
    bingo_cards: List[str]

class PDFFile(BaseModel):
    id: str
    filename: str
    file_path: str
    room_code: str

    class Config: 
        orm_mode = True # easier compatibility with SQLAlchemy objects for APIs