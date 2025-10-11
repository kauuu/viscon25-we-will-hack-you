from fastapi import FastAPI, Depends, HTTPException, Request, status, Body
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any, Annotated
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


def _create_cards(room_code: str, card_texts: list, db: Session):
    new_cards = []
    for text in card_texts:
        card_id = generate_room_code()
        card = models.CardDB(
            code=card_id,
            text=text,
            room_id=room_code
        )
        db.add(card)
        new_cards.append(card)
    return new_cards


def _create_board(user_id: str, room_code: str, card_ids: list, db: Session):
    board_code = generate_room_code()
    board = models.BoardDB(code=board_code, room_code=room_code, user_id=user_id, card_ids=card_ids)
    db.add(board)
    db.commit()
    return {"board": board}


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
    if not player: 
        HTTPException(
                status_code=404, 
                detail="Player not registered")
    else:
        return {
                "message": f"Player {player.id} logged in.", 
                "player": player.__dict__};

@app.post("api/rooms/addPlayer")
def add_player_to_room(
        room_code: str, 
        request: Request, 
        db: Session = Depends(get_db)):
    # TODO
    return {"message": f""}

@app.get("api/rooms/getPlayers")
def get_players_from_room(
        room_code: str, 
        request: Request, 
        db: Session = Depends(get_db)):
    # TODO
    return {"message": f""}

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

    # Create cards
    created_cards = _create_cards(room_code=code, card_texts=cards, db=db)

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
@app.get("/api/board/list_all_boards")
def get_all_boards(db: Session = Depends(get_db)): # Removed unused 'request'
    
    board = db.query(models.BoardDB)

    return {"boards": [b.__dict__ for b in board]}


@app.get("/api/board/retrieve_board/{room_code}")
def get_room_board(room_code : str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    board = db.query(models.BoardDB)\
        .filter(
    (models.BoardDB.room_code == room_code) & 
    (models.BoardDB.user_id == user.id))\
        .first()
    if board == None:
        # here is where we should be assigning cards 
        board = _create_board(user_id=user.id, room_code = room_code, card_ids = ["ajknjs","jdnjdsk"], db=db)["board"]
    cards =  db.query(models.CardDB).filter(models.CardDB.code.in_(board.card_ids)).all()
    return { 
        "cards" : [c.__dict__ for c in cards]
    }


# cards
@app.get("/api/cards/retrieve_cards/{room_code}")
def get_cards(room_code : str, db: Session = Depends(get_db)): 
    card_texts = db.query(models.CardDB)\
        .filter(models.CardDB.room_id == room_code)\
        .all()
    return {
        "phrases": [text.text for text in card_texts],
        "ids": [text.code for text in card_texts]
    }

@app.get("/api/cards/retrieve_all_cards")
def get_all_cards(db: Session = Depends(get_db)):    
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

