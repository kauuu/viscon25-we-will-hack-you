from fastapi import FastAPI, Depends, HTTPException, Request, status, Body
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

def _create_cards(board_id: str, card_texts: list, db: Session):
    new_cards = []
    for text in card_texts:
        card_id = generate_room_code()
        card = models.CardDB(
            code=card_id,
            text=text,
            board_id=board_id
        )
        db.add(card)
        new_cards.append(card)
    return new_cards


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
    p_in_r = db.query(models.PlayerInRoomDB).filter(models.PlayerInRoomDB.room_code == room_code).filter(models.PlayerInRoomDB.player_id == user.id).first()
    if p_in_r is not None:
        raise HTTPException(
                status_code=403,
                detail="Player already joined this room")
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

@app.post("/api/rooms/leave")
def remove_player_from_room(
        room_code: str,
        request: Request,
        db: Session = Depends(get_db)):
    user = extract_user(request)
    p_in_r = db.query(models.PlayerInRoomDB).filter(models.PlayerInRoomDB.room_code == room_code).filter(models.PlayerInRoomDB.player_id == user.id).first()
    if p_in_r is None:
        raise HTTPException(
                status_code=404,
                detail="player is not part of that room")
    db.delete(p_in_r)
    db.commit()
    return {"message": f"Player {user.id} successfully left room {room_code}", "p_in_r": p_in_r.__dict__}


@app.get("/api/rooms/getPlayers")
def get_players_from_room(
        room_code: str, 
        request: Request, 
        db: Session = Depends(get_db)):
    player_list = db.query(models.PlayerInRoomDB).filter(models.PlayerInRoomDB.room_code == room_code).all()

    return {"player_list": [r.player_id for r in player_list]}

@app.post("/api/rooms/leave")
def leave_room(
        room_code: str,
        request: Request,
        db: Session = Depends(get_db)):
    user = extract_user(request)
    player_in_room = db.query(models.PlayerInRoomDB).filter(
        models.PlayerInRoomDB.room_code == room_code,
        models.PlayerInRoomDB.player_id == user.id
    ).first()

    if not player_in_room:
        raise HTTPException(
            status_code=404,
            detail="Player not found in this room"
        )
    
    db.delete(player_in_room)
    db.commit()

    remaining_players = db.query(models.PlayerInRoomDB).filter(
        models.PlayerInRoomDB.room_code == room_code
    ).count()

    if remaining_players == 0:
        room_to_close = db.query(models.RoomDB).filter(models.RoomDB.code == room_code).first()
        if room_to_close:
            room_to_close.is_open = False
            db.commit()
            return {"message": f"Player {user.id} left room {room_code}. Room is now empty and has been closed."}
    
    return {"message": f"Player {user.id} left room {room_code}"}

# opens a room
@app.post("/api/rooms/open")
def open_room(
    request: Request,
    data: dict = Body(...),
    db: Session = Depends(get_db)
):
    user = extract_user(request)

    # Extract values manually
    title = data.get("title")
    cards = data.get("cards")

    # Validate
    if not isinstance(title, str):
        raise HTTPException(status_code=400, detail="Field 'title' must be a string")
    if not isinstance(cards, list) or not all(isinstance(c, str) for c in cards):
        raise HTTPException(status_code=400, detail="Field 'cards' must be a list of strings")

    # Create room
    code = generate_room_code()
    room = models.RoomDB(code=code, title=title, owner_id=user.id)
    db.add(room)

    # Create board + cards
    board = _create_board(room_code=code, db=db)
    created_cards = _create_cards(board_id=board.code, card_texts=cards, db=db)

    # Commit all
    db.commit()
    db.refresh(room)

    return {
        "message": f"Room opened by {user.name}",
        "room": {
            "code": room.code,
            "title": room.title,
            "owner_id": room.owner_id,
            "is_open": room.is_open,
        },
        "board_code": board.code,
        "cards": [c.text for c in created_cards],
    }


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
@app.get("/api/board/list_boards")
def get_cards(db: Session = Depends(get_db)): # Removed unused 'request'
    
    board = db.query(models.BoardDB)

    return {"open_boards": [b.__dict__ for b in board]}



@app.get("/api/board/retrieve_cards/{room_code}")
def get_cards(room_code : str, db: Session = Depends(get_db)): # Removed unused 'request'    
    card_texts = db.query(models.CardDB.text)\
        .join(models.BoardDB, models.BoardDB.code == models.CardDB.board_id)\
        .filter(models.BoardDB.room_id == room_code)\
        .all()
    return {
        "phrases": [text[0] for text in card_texts]
    }

@app.get("/api/board/retrieve_all_cards")
def get_all_cards(db: Session = Depends(get_db)): # Removed unused 'request'    
    cards = db.query(models.CardDB).all()
    return {"cards": [c.__dict__ for c in cards]}

@app.post("/api/cards/select/{card_code}")
def select_card(card_code: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    card = db.query(models.CardDB).filter(models.CardDB.code == card_code).first()
    if card.selected_by == None:
        card.is_selected = True
        card.selected_by = user.id
    db.commit()
    return {"message": f"Card {card.code} selected by {user.id}"}

@app.post("/api/cards/deselect/{card_code}")
def deselect_card(card_code: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    card = db.query(models.CardDB).filter(models.CardDB.code == card_code).first()
    if card.selected_by == user.id:
        card.is_selected = False
    db.commit()
    return {"message": f"Card {card.code} deselected by {user.id}"}
