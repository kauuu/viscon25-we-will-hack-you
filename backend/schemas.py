from pydantic import BaseModel

class Room(BaseModel):
    code: str
    title: str
    is_open: bool
    owner_id: str

class User(BaseModel):
    id: str
    name: str
