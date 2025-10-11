from pydantic import BaseModel
from datetime import datetime
from typing import List

class Room(BaseModel):
    code: str
    title: str # lecture title
    is_open: bool
    owner_id: str

class User(BaseModel):
    id: str
    name: str

class BingoCard(BaseModel): 
    id: str
    description: str
    checked: bool
    checked_by: str # user id is stored here
    checked_at: datetime # when the user checked it at

class BingoBoard(BaseModel):
    id: str
    size: int
    room_code: str
    bingo_cards: List[BingoCard]

class PDFFile(BaseModel):
    id: str
    filename: str
    file_path: str
    room_code: str

    class Config: 
        orm_mode = True # easier compatibility with SQLAlchemy objects for APIs