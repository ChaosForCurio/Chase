import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=API_KEY)

print("Listing all models and supported generation methods:")
for m in genai.list_models():
    print(f"Name: {m.name}")
    print(f"  Methods: {m.supported_generation_methods}")
    print(f"  Description: {m.description}")
