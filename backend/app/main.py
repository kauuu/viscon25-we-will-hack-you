from fastapi import FastAPI, Depends, HTTPException, Request, status, UploadFile, File
from sqlalchemy.orm import Session
from . import models, schemas
from .database import SessionLocal, engine
import random, string
import os
from uuid import uuid4

# Initialize DB
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Lecture Rooms API")
USE_MOCK_AUTHENTICATION = True

# this is used to store the pdfs on the server
UPLOAD_DIR = "uploaded_pdfs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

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
@app.get("/api/me", response_model=schemas.User)
def auth_me(request: Request):
    return extract_user(request)

@app.post("/api/rooms/open")
def open_room(title: str, request: Request, db: Session = Depends(get_db)):
    user = extract_user(request)
    code = generate_room_code()
    room = models.RoomDB(code=code, title=title, owner_id=user.id)
    db.add(room)
    db.commit()
    db.refresh(room)
    return {"message": f"Room opened by {user.name}", "room": room.__dict__}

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

@app.get("/api/rooms")
def list_rooms(db: Session = Depends(get_db)):
    open_rooms = db.query(models.RoomDB).filter(models.RoomDB.is_open == True).all()
    return {"open_rooms": [r.__dict__ for r in open_rooms]}


@app.post("/upload-pdf/", response_model=schemas.PDFFile)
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
