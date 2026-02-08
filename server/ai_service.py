import os
import google.generativeai as genai
from dotenv import load_dotenv
import chess

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
def get_model():
    """Find the best available model that supports generation."""
    try:
        models = [m.name for m in genai.list_models() if "generateContent" in m.supported_generation_methods]
        # Prefer 1.5-flash or 2.0-flash-exp
        for preferred in ["models/gemini-1.5-flash", "models/gemini-1.5-flash-latest", "models/gemini-2.0-flash-exp", "models/gemini-pro"]:
            if preferred in models:
                logger.info(f"Selected preferred model: {preferred}")
                return genai.GenerativeModel(preferred)
        if models:
            logger.info(f"Selected first available model: {models[0]}")
            return genai.GenerativeModel(models[0])
    except Exception as e:
        logger.error(f"Error listing models: {e}")
    return None

if not API_KEY:
    print("Warning: GEMINI_API_KEY not found in .env")
else:
    genai.configure(api_key=API_KEY)

import logging
import re

logger = logging.getLogger(__name__)

def get_ai_move(fen: str, history: list[str]) -> str:
    if not API_KEY:
        logger.error("Gemini API not configured")
        return None
    
    # Initialize model inside function for freshness
    model = get_model()
    if not model:
        logger.error("Could not initialize any Gemini model")
        return None

    board = chess.Board(fen)
    prompt = f"""
    You are an expert chess engine. The current board position in FEN is: {fen}.
    The move history is: {', '.join(history)}.
    It is { 'White' if board.turn == chess.WHITE else 'Black' }'s turn.
    
    Analyze the position and suggest the best move.
    Return ONLY the move in UCI format (e.g., e2e4, g1f3). 
    Do not obscure the move with markdown or extra text.
    Just the move string.
    """

    try:
        logger.info(f"Calling Gemini for FEN: {fen}")
        response = model.generate_content(prompt)
        text = response.text.strip()
        logger.info(f"Gemini raw response: {text}")
        
        # Extract move using regex in case of extra text
        # UCI moves are usually 4 chars (e2e4) or 5 chars if promotion (e7e8q)
        match = re.search(r'[a-h][1-8][a-h][1-8][qrbn]?', text)
        if match:
            move_uci = match.group(0)
            logger.info(f"Extracted UCI move: {move_uci}")
            return move_uci
        
        logger.warning(f"Failed to parse move from response: {text}")
        return text # Try returning raw if no match
    except Exception as e:
        logger.exception(f"Error calling Gemini: {e}")
        return None
