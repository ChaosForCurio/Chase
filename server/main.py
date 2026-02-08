from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import chess
import logging
import os
from models import NewGameResponse, MoveRequest, MoveResponse
from game_logic import validate_move, update_board, is_game_over, get_game_result
from ai_service import get_ai_move

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("server_debug.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app = FastAPI()

origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Chess AI Backend is running!"}

@app.post("/api/new-game", response_model=NewGameResponse)
def new_game():
    board = chess.Board()
    return NewGameResponse(fen=board.fen(), message="New game started")

@app.post("/api/move", response_model=MoveResponse)
def make_move(request: MoveRequest):
    fen = request.fen
    user_move_uci = request.move
    history = request.history

    # 1. Validate User Move
    if not validate_move(fen, user_move_uci):
        return MoveResponse(
            fen=fen,
            ai_move="",
            message="Illegal move",
            game_over=False
        )

    # 2. Update Board with User Move
    new_fen_after_user = update_board(fen, user_move_uci)
    
    # 3. Check for Game Over after User Move
    if is_game_over(new_fen_after_user):
        result = get_game_result(new_fen_after_user)
        return MoveResponse(
            fen=new_fen_after_user,
            ai_move="",
            message="Game Over",
            game_over=True,
            result=result
        )

    # 4. Get AI Move
    try:
        updated_history = history + [user_move_uci]
        ai_move_uci = get_ai_move(new_fen_after_user, updated_history)
        
        if not ai_move_uci:
             return MoveResponse(
                fen=new_fen_after_user,
                ai_move="",
                message="AI failed to generate move",
                game_over=False
            )

        # 5. Validate AI Move (Paranoia check)
        if not validate_move(new_fen_after_user, ai_move_uci):
             # Fallback logic could go here
             return MoveResponse(
                fen=new_fen_after_user,
                ai_move="",
                message=f"AI generated illegal move: {ai_move_uci}",
                game_over=False
            )
            
        # 6. Update Board with AI Move
        final_fen = update_board(new_fen_after_user, ai_move_uci)
        
        # 7. Check for Game Over after AI Move
        game_over = is_game_over(final_fen)
        result = get_game_result(final_fen) if game_over else None

        return MoveResponse(
            fen=final_fen,
            ai_move=ai_move_uci,
            message="Move successful",
            game_over=game_over,
            result=result
        )

    except Exception as e:
        print(f"Error processing move: {e}")
        return MoveResponse(
            fen=fen,
            ai_move="",
            message=f"Internal error: {e}",
            game_over=False
        )
