from pydantic import BaseModel

class Room(BaseModel):
    code: str
    title: str
    is_open: bool
    owner_id: str

class User(BaseModel):
    id: str
    name: str
<<<<<<< Updated upstream
=======

class Player(BaseModel):
    id: str
    nick: str

class BingoBoard(BaseModel):
    id: str
    size: int
    room_code: str
    bingo_cards: List[str]

class BingoCards(BaseModel):
    id: str
    text: str
>>>>>>> Stashed changes
