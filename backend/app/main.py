from fastapi import FastAPI, Depends, HTTPException, Request, status, UploadFile, File, Body,  WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any, Annotated
from . import models, schemas
from .database import SessionLocal, engine
import random, string
import os
import json
from uuid import uuid4
from .ai import AIService
import shutil

# Initialize DB
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
        docs_url="/api/docs", 
        openapi_url="/api/openapi.json", 
        title="Lecture Rooms API"
        )
USE_MOCK_AUTHENTICATION = True

# this is used to store the pdfs on the server
UPLOAD_DIR = "uploaded_pdfs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Set up AI Service 
LITELLM_PROXY_API_KEY = os.getenv("LITELLM_PROXY_API_KEY")
LITELLM_PROXY_API_BASE = os.getenv("LITELLM_PROXY_API_BASE")
print("API KEY is ", LITELLM_PROXY_API_KEY)
ai_service = AIService(
    "openai/gpt-4o-mini", LITELLM_PROXY_API_BASE, LITELLM_PROXY_API_KEY
)
print("KEY: ", ai_service.api_key)
print("URL: ", ai_service.api_base_url)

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
    db.commit()


@app.get("/api/rooms/getPlayers")
def get_players_from_room(
        room_code: str, 
        request: Request, 
        db: Session = Depends(get_db)):
    player_list = db.query(models.PlayerInRoomDB).filter(models.PlayerInRoomDB.room_code == room_code).all()

    return {"player_list": [db.query(models.PlayerDB).filter(models.PlayerDB.id == r.player_id).first().nick for r in player_list]}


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
        room_cards = db.query(models.CardDB).filter(models.CardDB.room_id == room_code).all()
        available_card_ids = [card.code for card in room_cards]
        
        # A standard 5x5 bingo card requires 24 unique phrases (center is free space)
        REQUIRED_CARD_COUNT = 24 
        
        if len(available_card_ids) < REQUIRED_CARD_COUNT:
            # This should ideally be caught during room creation, but serves as a safeguard
            raise HTTPException(status_code=400, detail="Not enough unique cards available for this room to create a board.")

        selected_card_ids = random.sample(available_card_ids, REQUIRED_CARD_COUNT)
        
        board = _create_board(user_id=user.id, room_code=room_code, card_ids=selected_card_ids, db=db)["board"]
    cards =  db.query(models.CardDB).filter(models.CardDB.code.in_(board.card_ids)).all()
    return {
    "cards": [
        {
            "id": c.code,
            "text": c.text,
            "selected": getattr(c, "is_selected", False)  # Use correct field name!
        }
        for c in cards
    ]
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


@app.post("/api/pdfs/upload-pdf/", response_model=schemas.PDFFile)
async def upload_pdf(room_code: str, file: UploadFile = File(...),  db: Session = Depends(get_db)):
    # Ensure the uploaded file is a PDF
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    # Generate a unique ID and file path
    file_id = str(uuid4())
    os.makedirs(os.path.join(UPLOAD_DIR, room_code), exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, room_code, f"{file_id}.pdf")
    

    # Save the file to the server
    with open(file_path, "wb") as f:
        f.write(await file.read())

    # Save metadata to the database
    pdf_file = models.PDFFileMetaDB(
        id=file_id,
        filename=file.filename,
        file_path=file_path,
        room_code=room_code
    )

    db.add(pdf_file)
    db.commit()
    db.refresh(pdf_file)

    return pdf_file

@app.delete("/api/pdfs/clear-room-pdfs/")
async def clear_room_pdfs(room_code: str, db: Session = Depends(get_db)):
    # Query all PDFs associated with the room
    pdfs_to_delete = db.query(models.PDFFileMetaDB).filter(models.PDFFileMetaDB.room_code == room_code).all()
    
    # Delete each PDF record
    for pdf in pdfs_to_delete:
        db.delete(pdf)
    
    # Commit the changes to the database
    db.commit()

    room_directory_path = os.path.join(UPLOAD_DIR, room_code)
    # delete all the files from server
    try:
        shutil.rmtree(room_directory_path)
        print(f"Directory '{room_directory_path}' and all its contents have been deleted.")
    except FileNotFoundError:
        print(f"Directory '{room_directory_path}' does not exist.")
    except PermissionError:
        print(f"Permission denied: Unable to delete '{room_directory_path}'.")
    except Exception as e:
        print(f"An error occurred: {e}")


@app.get("/api/pdfs/get-room-pdfs/")
async def get_room_pdfs(room_code: str, db: Session = Depends(get_db)):
    # Query all PDFs associated with the room
    pdfs_room = db.query(models.PDFFileMetaDB).filter(models.PDFFileMetaDB.room_code == room_code).all()
    
    return pdfs_room

@app.get("/api/generate-keywords/")
async def generate_keywords(room_code: str, db: Session = Depends(get_db)):
    keywords = ai_service.extract_keywords(room_code)
    return keywords


# cards


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, room_id: str, websocket: WebSocket):
        await websocket.accept()
        if room_id not in self.active_connections:
            self.active_connections[room_id] = []
        self.active_connections[room_id].append(websocket)
        print(f"WebSocket connected to room {room_id}")

    def disconnect(self, room_id: str, websocket: WebSocket):
        if room_id in self.active_connections:
            self.active_connections[room_id].remove(websocket)
            print(f"WebSocket disconnected from room {room_id}")

    async def broadcast(self, room_id: str, message: dict):
        """Send message to all sockets in a given room"""
        if room_id in self.active_connections:
            dead = []
            for ws in self.active_connections[room_id]:
                try:
                    await ws.send_text(json.dumps(message))
                except Exception:
                    dead.append(ws)
            for ws in dead:
                self.active_connections[room_id].remove(ws)

    async def broadcast_card_update(self, room_id: str, card_code: str, is_selected: bool):
        """Used by REST routes to send update via WebSocket"""
        await self.broadcast(room_id, {
            "type": "card_update",
            "card_code": card_code,
            "is_selected": is_selected
        })

manager = ConnectionManager()

# ==============================================================
# REST Endpoints for Card Selection
# ==============================================================

@app.post("/api/cards/select/{card_code}")
async def select_card(card_code: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    card = db.query(models.CardDB).filter(models.CardDB.code == card_code).first()
    if not card:
        return {"error": "Card not found"}
    if card.selected_by is None:
        card.is_selected = True
        card.selected_by = user.id
        db.commit()
        # Broadcast update to everyone in the same room
        await manager.broadcast_card_update(card.room_id, card.code, True)
    return {"message": f"Card {card.code} selected by {user.id}"}

@app.post("/api/cards/deselect/{card_code}")
async def deselect_card(card_code: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    card = db.query(models.CardDB).filter(models.CardDB.code == card_code).first()
    if not card:
        return {"error": "Card not found"}
    if card.selected_by == user.id:
        card.is_selected = False
        card.selected_by = None
        db.commit()
        await manager.broadcast_card_update(card.room_id, card.code, False)
    return {"message": f"Card {card.code} deselected by {user.id}"}


# ==============================================================
# WebSocket Endpoint
# ==============================================================

@app.websocket("/ws/bingo/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    """Each player joins their room and receives updates when cards are selected/deselected"""
    await manager.connect(room_id, websocket)
    try:
        while True:
            # Keep connection alive; you can listen for client pings here if needed
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(room_id, websocket)
    except Exception:
        manager.disconnect(room_id, websocket)


