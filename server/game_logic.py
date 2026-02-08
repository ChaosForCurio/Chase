import chess

def validate_move(fen: str, move_uci: str) -> bool:
    board = chess.Board(fen)
    try:
        move = chess.Move.from_uci(move_uci)
        return move in board.legal_moves
    except ValueError:
        return False

def update_board(fen: str, move_uci: str) -> str:
    board = chess.Board(fen)
    move = chess.Move.from_uci(move_uci)
    board.push(move)
    return board.fen()

def is_game_over(fen: str):
    board = chess.Board(fen)
    return board.is_game_over()

def get_game_result(fen: str):
    board = chess.Board(fen)
    if board.is_checkmate():
        return "Checkmate"
    if board.is_stalemate():
        return "Stalemate"
    if board.is_insufficient_material():
        return "Insufficient Material"
    return None
