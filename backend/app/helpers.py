import PyPDF2
import os
from . import models
from . import schemas 
from . import database
from sqlalchemy.orm import Session
import string


def clean_phrase(phrase):
    # Define the characters to remove (punctuation)
    unnecessary_chars = string.punctuation  # Includes ., !, ?, etc.
    
    # Remove unnecessary characters
    cleaned_phrase = ''.join(char for char in phrase if char not in unnecessary_chars)
    
    # Return the cleaned phrase
    return cleaned_phrase

def extract_text_from_pdf(pdf_file : schemas.PDFFile):
    with open(pdf_file.file_path, "rb") as file:
        reader = PyPDF2.PdfReader(file)
        text = ""
        for page in reader.pages: 
            text += page.extract_text()
        return text

def get_pdfs_by_room_code(room_code: str, db: Session = next(database.get_db())):
    return db.query(models.PDFFileMetaDB).filter(models.PDFFileMetaDB.room_code == room_code).all()

def get_content_for_pdf(file_path: str):
    # Open the PDF file
    reader = PyPDF2.PdfReader(file_path)
    text = ""
    
    # Iterate through all pages and extract text
    for page in reader.pages:
        text += page.extract_text()
    
    return text