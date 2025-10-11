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

def get_player(id: str, db: Session) -> models.PlayerDB:
    player = db.query(models.PlayerDB).filter(models.PlayerDB.id == id).first()
    return player

def _create_board(room_code: str, db: Session) -> models.BoardDB:
    board_code = generate_room_code()
    board = models.BoardDB(code=board_code, size=25, room_id=room_code)
    db.add(board)
    # NOTE: We don't call db.commit() here, letting the calling function manage the transaction
    return board

# ----------------------
# Endpoints
# ----------------------

## rooms 

# gets user
@app.get("/api/me", response_model=schemas.User)
def auth_me(request: Request):
    return extract_user(request)


# register Player
@app.post("/api/register")
def register(nick: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    player = db.query(models.PlayerDB).filter(models.PlayerDB.id == user.id).first()
    if not player:
        player = models.PlayerDB(id=user.id, nick=nick)
        db.add(player)
        db.commit()
        db.refresh(player)
        return {"message": f"player {nick} registered under id: {user.id}", "player": player.__dict__}
    else:
        raise HTTPException(
                status_code=403, 
                detail="You can only register once")

@app.get("/api/login")
def login(request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    player = db.query(models.PlayerDB).filter(models.PlayerDB.id == user.id).first()
    if player is None: 
        raise HTTPException(
                status_code=404, 
                detail="Player not registered")
    else:
        return {
                "message": f"Player {player.id} logged in.", 
                "player": player.__dict__};

@app.post("/api/rooms/join")
def add_player_to_room(
        room_code: str, 
        request: Request, 
        db: Session = Depends(get_db)):
    user = extract_user(request)
    player = get_player(user.id, db)
    if player is None:
        raise HTTPException(
                status_code=404,
                detail="Player not registered")
    room = db.query(models.RoomDB).filter(models.RoomDB.code == room_code).first()
    if room is None:
        raise HTTPException(
                status_code=404,
                detail="Room doesn't exist")
    p_in_r = models.PlayerInRoomDB(room_code=room.code, player_id=player.id)
    db.add(p_in_r)
    db.commit()
    db.refresh(p_in_r)
    return {
            "message": f"Added player {player.id} to room {room.code}", 
            "p_in_r": p_in_r.__dict__}

@app.get("/api/rooms/getPlayers")
def get_players_from_room(
        room_code: str, 
        request: Request, 
        db: Session = Depends(get_db)):
    player_list = db.query(models.PlayerInRoomDB).filter(models.PlayerInRoomDB.room_code == room_code).all()

    return {"player_list": [r.player_id for r in player_list]}

# opens a room
@app.post("/api/rooms/open")
def open_room(title: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    code = generate_room_code()
    room = models.RoomDB(code=code, title=title, owner_id=user.id)
    db.add(room)
    board = _create_board(room_code=code, db=db) 
    # Commit the transaction for both room and board
    db.commit()
    db.refresh(room)
    return {"message": f"Room opened by {user.name}", "room": room.__dict__, "board_code": board.code}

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
    open_rooms = db.query(models.RoomDB).filter(True).all()
    return {"open_rooms": [r.__dict__ for r in open_rooms]}

## boards
@app.get("/api/board/list_boards")
def get_cards(db: Session = Depends(get_db)): # Removed unused 'request'
    
    board = db.query(models.BoardDB)

    return {"open_boards": [b.__dict__ for b in board]}

@app.get("/api/board/retrieve_cards/{room_code}")
def get_cards(room_code : str, db: Session = Depends(get_db)): # Removed unused 'request'    
    board = db.query(models.BoardDB).filter(models.BoardDB.room_id == room_code).first()
    return {
        "phrases": board.bingo_cards
    }
