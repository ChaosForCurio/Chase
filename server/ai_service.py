import os
import google.generativeai as genai
from dotenv import load_dotenv
import chess
import logging
import re
from opening_book import get_opening_move

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
logger = logging.getLogger(__name__)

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

def get_ai_move(fen: str, history: list[str]) -> str:
    if not API_KEY:
        logger.error("Gemini API not configured")
        return None
    
    # Initialize model inside function for freshness
    model = get_model()
    if not model:
        logger.error("Could not initialize any Gemini model")
        return None

    # 0. Check Opening Book First
    book_move = get_opening_move(fen)
    if book_move:
        logger.info(f"Opening Book Hit for FEN: {fen} -> {book_move}")
        return book_move

    board = chess.Board(fen)
    legal_moves = [move.uci() for move in board.legal_moves]
    
    prompt = f"""
    You are a Grandmaster-level chess engine with a strategic, aggressive style.
    Your goal is to control the center, develop pieces rapidly, and punish opponent mistakes.
    
    Current FEN: {fen}
    Turn: { 'White' if board.turn == chess.WHITE else 'Black' }
    Move History: {', '.join(history[-10:])}
    
    Legal Moves: {', '.join(legal_moves)}
    
    Task: Analyze the position and select the SINGLE BEST move in UCI format.
    
    CRITICAL INSTRUCTIONS:
    1. Output ONLY the UCI move (e.g., "e2e4", "e7e8q"). No explanations.
    2. Move must be strictly from the Legal Moves list.
    3. If there is a forced mate, find it.
    4. Do NOT use SAN (like "Nf3"). Use "g1f3".
    
    Reply with ONLY the UCI move:
    """

    try:
        logger.info(f"Calling Gemini for FEN: {fen}")
        response = model.generate_content(prompt)
        text = response.text.strip()
        logger.info(f"Gemini raw response: {text}")
        
        # Extract move using regex in case of extra text
        # UCI moves are usually 4 chars (e2e4) or 5 chars if promotion (e7e8q)
        match = re.search(r'\b([a-h][1-8][a-h][1-8][qrbn]?)\b', text)
        if match:
            move_uci = match.group(1)
            logger.info(f"Extracted UCI move: {move_uci}")
            return move_uci
        
        logger.warning(f"Failed to parse move from response: {text}")
        return text # Try returning raw if no match, though likely to fail validation
    except Exception as e:
        logger.exception(f"Error calling Gemini: {e}")
        return None
