from .helpers import * 
from .database import *
from sqlalchemy.orm import Session
from .models import PDFFileMetaDB
from fastapi import FastAPI, Depends
list
db = next(get_db())

def get_pdfs_by_room_code(room_code: str, db: Session = next(get_db())):
    return db.query(PDFFileMetaDB).filter(PDFFileMetaDB.room_code == room_code).all()

pdf_file = get_pdfs_by_room_code(1)[0]
keywords = process_pdf_and_extract_keywords(pdf_file)
print("Extracted Keywords and Concepts:")
print(keywords)