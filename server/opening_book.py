
import chess
import random

# A small opening book mapping FENs (or partial FENs) to best moves
# For simplicity, we can just use the starting FEN and a few common responses.

# Common openings represented by FENs (simplified without move counters)
OPENING_BOOK = {
    # Starting Position -> e4, d4, Nf3, c4
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -": ["e2e4", "d2d4", "g1f3", "c2c4"],
    
    # ----------------------------------------------------
    # AFTER 1. e4 (White) -> Black Responses
    # ----------------------------------------------------
    "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -": ["c7c5", "e7e5", "e7e6", "c7c6", "d7d6"], # Sicilian, Open, French, Caro-Kann, Pirc

    # 1. e4 e5 (Open Game) -> Nf3, Nc3, Bc4
    "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -": ["g1f3", "b1c3", "f1c4"],

    # 1. e4 c5 (Sicilian Defense) -> Nf3, Nc3
    "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -": ["g1f3", "b1c3"],

    # ----------------------------------------------------
    # AFTER 1. d4 (White) -> Black Responses
    # ----------------------------------------------------
    "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -": ["g8f6", "d7d5", "e7e6", "f7f5"], # Indian Defenses, Queen's Gambit, Dutch
    
    # 1. d4 d5 (Queen's Gambit / Slav) -> c4, Nf3
    "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -": ["c2c4", "g1f3"],

    # 1. d4 Nf6 (Indian Defenses) -> c4, Nf3
    "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -": ["c2c4", "g1f3"],
}

def get_opening_move(fen: str):
    """
    Tries to find a move in the opening book for the given FEN.
    Matches primarily based on piece placement, active color, and castling rights.
    Ignores move counters and en passant target if not critical (simplification).
    """
    # Parse FEN to get the key parts: pieces active_color castling
    parts = fen.split(" ")
    base_fen = " ".join(parts[:3]) # "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq"
    
    if base_fen in OPENING_BOOK:
        return random.choice(OPENING_BOOK[base_fen])
        
    # Also try with full en passant if we want to be specific, but often redundant for simple openings
    base_fen_with_ep = " ".join(parts[:4])
    if base_fen_with_ep in OPENING_BOOK:
        return random.choice(OPENING_BOOK[base_fen_with_ep])

    return None
