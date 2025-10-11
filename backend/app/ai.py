from datetime import datetime, timedelta

from litellm import _turn_on_debug, completion
from pydantic import ValidationError
from .helpers import * 

_turn_on_debug()  # Uncomment for debugging litellm requests

class AIService:
    def __init__(self, api_model: str, api_base_url: str, api_key: str):
        self.api_key = api_key
        self.api_base_url = api_base_url
        self.api_model = api_model

    def extract_keywords_from_pdf(self, pdf_content):
        prompt = f"Extract the main keywords and concepts from the following text and output it as a list of comma seprated values:\n\n{pdf_content}"

        response = completion(
            model=self.api_model,
            api_key=self.api_key,
            base_url=self.api_base_url,
            messages=[
                {"role": "system", "content": "You are a helpful assistant that extracts keywords and concepts from text. You only output comma separated keywords"},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "text"},
            max_tokens=200,  # Adjust based on your needs
            temperature=0.5
        )
    
        keywords = response['choices'][0]['message']['content']
        keywords = keywords.split(",")
        keywords = [clean_phrase(word) for word in keywords]
        return keywords

    def extract_keywords_from_room(self, room_code):
        # Step 1 -> use the room code to retrieve all pdfs in the room

        pdfs = get_pdfs_by_room_code(room_code)
        # Step 2 -> Extract text

        content = ""

        for pdf in pdfs: 
            content += "\n" + get_content_for_pdf(pdf.file_path)

        # Step 3 -> Use AI

        prompt = f"Extract the main keywords and concepts from the following text and output it as a list of comma seprated values:\n\n{content}"

        response = completion(
            model=self.api_model,
            api_key=self.api_key,
            base_url=self.api_base_url,
            messages=[
                {"role": "system", "content": "You are a helpful assistant that extracts keywords and concepts from text. You only output comma separated keywords"},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "text"},
            max_tokens=200,  # Adjust based on your needs
            temperature=0.5
        )
    
        return response['choices'][0]['message']['content']
