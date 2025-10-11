from fastapi import FastAPI, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from . import models, schemas
from .database import SessionLocal, engine
import random, string

# Initialize DB
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
        docs_url="/api/docs", 
        openapi_url="/api/openapi.json", 
        title="Lecture Rooms API"
        )
USE_MOCK_AUTHENTICATION = True

# ----------------------
# Helpers
# ----------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def generate_room_code(length=6):
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=length))

def extract_user(request: Request) -> schemas.User:
    if USE_MOCK_AUTHENTICATION:
        id = "aeinstein"
        name = "Albert Einstein"
    else:
        id = request.headers.get("X-User-Id")
        name = request.headers.get("X-User-Name")

    if not id or not name:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication headers"
        )
    return schemas.User(id=id, name=name)

# ----------------------
# Endpoints
# ----------------------

## rooms 

# gets user
@app.get("/api/me", response_model=schemas.User)
def auth_me(request: Request):
    return extract_user(request)

# opens a room
@app.post("/api/rooms/open")
def open_room(title: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    code = generate_room_code()
    room = models.RoomDB(code=code, title=title, owner_id=user.id)
    db.add(room)
    db.commit()
    db.refresh(room)
    board_code = generate_room_code()
    board = models.BoardDB(code=board_code, size=25, room_id=code)
    db.add(board)
    db.commit()
    db.refresh(board)
    return {"message": f"Room opened by {user.name}", "room": room.__dict__}

# closes a room (not actually implemented yet)
@app.post("/api/rooms/close/{room_code}")
def close_room(room_code: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    room = db.query(models.RoomDB).filter(models.RoomDB.code == room_code).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room.owner_id != user.id:
        raise HTTPException(status_code=403, detail="You can only close your own rooms")
    room.is_open = False
    db.commit()
    return {"message": f"Room {room_code} closed by {user.name}"}

# see all open rooms
@app.get("/api/rooms")
def list_rooms(db: Session = Depends(get_db)):
    open_rooms = db.query(models.RoomDB).filter(models.RoomDB.is_open == True).all()
    return {"open_rooms": [r.__dict__ for r in open_rooms]}

## boards
@app.get("/api/board/{room_code}")
def get_cards(room_code: str, request: Request, db: Session = Depends(get_db)):
    schemas.BingoBoard board = new schemas.BingoBoard()
    db.query(models.BoardDB).filter(models.BoardDB.room_id == room_code).first()
    return {"board_cards": f"Cards {board.bingo_cards} in room {board.room_id}"}