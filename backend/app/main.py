from fastapi import FastAPI, Depends, HTTPException, Request, status, UploadFile, File, Body
from sqlalchemy.orm import Session
from PyPDF2 import PdfReader
from . import models, schemas
from .database import SessionLocal, engine
import random, string
import os
from uuid import uuid4
from .ai import AIService
import shutil
from datetime import datetime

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
    p_in_r = models.PlayerInRoomDB(room_code=room.code, 
                                   player_id=player.id, 
                                   score=0)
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

    return {"player_list": [{ "player_name": (db.query(models.PlayerDB).filter(models.PlayerDB.id == r.player_id).first().nick), "player_score": r.score} for r in player_list]}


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
    cards = db.query(models.CardDB)\
        .join(models.BoardDB, models.BoardDB.code == models.CardDB.board_id)\
        .filter(models.BoardDB.room_id == room_code)\
        .all()
    result = [{"id": card.code, "text": card.text} for card in cards]
    return {"cards": result}

@app.get("/api/board/retrieve_all_cards")
def get_all_cards(db: Session = Depends(get_db)): # Removed unused 'request'    
    cards = db.query(models.CardDB).all()
    return {"cards": [c.__dict__ for c in cards]}

@app.post("/api/cards/select/{card_code}")
def select_card(card_code: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    card = db.query(models.CardDB).filter(models.CardDB.code == card_code).first()
    if card and card.selected_by is None:
        card.is_selected = True
        card.selected_by = user.id
        # i'm not sure about how many results we will get
        players = db.query(models.PlayerInRoomDB).filter(models.PlayerInRoomDB.player_id == user.id).all()
        for player in players:
            player.score += 100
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

@app.post("/api/generate-cards-directly-from-pdf")
async def generate_cards_from_pdf(file: UploadFile = File(...),  db: Session = Depends(get_db)):
     # Ensure the uploaded file is a PDF
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    # Read the uploaded PDF file
    try:
        pdf_reader = PdfReader(file.file)
        extracted_text = ""

        # Extract text from each page
        for page in pdf_reader.pages:
            extracted_text += page.extract_text()

        # Get Keywords from LLM
        keywords = ai_service.extract_keywords_from_pdf(extracted_text)
        return keywords
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred while processing the PDF: {e}")


@app.post("/api/post-message")
def add_message_to_room(room_code: str, 
                        request: Request, 
                        data: dict = Body(...),
                        db: Session = Depends(get_db)):
    user = extract_user(request)
    id = generate_room_code(20)
    message_str = data.get("message")
    if not isinstance(message_str, str) or message_str == "":
        raise HTTPException(status_code=400, detail="Field 'message' must be a string")
    now = datetime.now()
    player = get_player(user.id, db)
    if not player:
        raise HTTPException(status_code=404,
                            detail="player not found")
    message = models.MessagesDB(id=id,
                                room_code=room_code,
                                player_nick=player.nick,
                                message=message_str,
                                time_stamp=now)
    db.add(message)
    db.commit()
    db.refresh(message)

    return {"message": "Succesfully posted message", "message": message.__dict__}



@app.get("/api/messages/get")
def get_messages_from_room(room_code: str,
                           db: Session = Depends(get_db)):
    messages = db.query(models.MessagesDB).filter(models.MessagesDB.room_code == room_code).all()
    messages.sort(key=lambda x: x.time_stamp, reverse=True)


    return {"messages": [m.__dict__ for m in messages]}

@app.get("/api/board/retrieve_selected_cells/{room_code}")
def retrieve_selected_cells(room_code: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    board = db.query(models.BoardDB).filter(models.BoardDB.room_id == room_code).first()
    if not board:
        return []

    # Query selected cards on that board by the user
    selected_cards = (
        db.query(models.CardDB)
        .filter(
            models.CardDB.board_id == board.code,
            models.CardDB.is_selected == True
        )
        .all()
    )

    # Format the response list as array of card codes
    card_codes = [card.code for card in selected_cards]
    return {"selectedCardIds": card_codes}

@app.post("/api/board/claim_bingo/{room_code}")
def claim_bingo(room_code: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    board = db.query(models.BoardDB).filter(models.BoardDB.room_id == room_code).with_for_update().first()
    if not board:
        raise HTTPException(status_code=404, detail="Room not found")

    if not board.is_active:
        # Already claimed
        return {"message": "Game already claimed", "winner_id": board.winner_id, "winner_name": board.winner_name}

    board.is_active = False
    board.winner_id = user.id
    board.winner_name = user.name  # adjust as per your user model

    # i'm not sure about how many results we will get
    players = db.query(models.PlayerInRoomDB).filter(models.PlayerInRoomDB.player_id == user.id).all()
    for player in players:
        player.score += 1000
        
    db.commit()
    return {"message": f"User {user.id} claimed BINGO and won the game!"}


@app.get("/api/board/retrieve_bingo_status/{room_code}")
def retrieve_bingo_status(room_code: str, db: Session = Depends(get_db)):
    board = db.query(models.BoardDB).filter(models.BoardDB.room_id == room_code).first()

    return {"is_active": board.is_active,
            "winner_id": board.winner_id,
            "winner_name": board.winner_name}

@app.post("/api/board/reset_cards/{room_id}")
def reset_cards(room_id: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)

    # Find the room
    room = db.query(models.RoomDB).filter(models.RoomDB.code == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    
    if room.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Only the room owner can start a new game")
    
    # Find the board using the provided room code
    board = db.query(models.BoardDB).filter(models.BoardDB.room_id == room_id).first()
    if not board:
        raise HTTPException(status_code=404, detail=f"Board with code '{room_id}' not found")

    # Get all cards linked to this board
    cards = db.query(models.CardDB).filter(models.CardDB.board_id == board.code).all()
    if not cards:
        raise HTTPException(status_code=404, detail=f"No cards found for board '{room_id}'")

    # Reset card selection state
    for card in cards:
        card.is_selected = False
        card.selected_by = None

    # Reactivate board if it was marked inactive (new game resets it)
    board.is_active = True
    board.winner_id = None
    board.winner_name = None

    db.commit()

    return {"message": f"All cards for board '{room_id}' have been reset successfully."}
