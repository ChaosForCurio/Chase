from pydantic import BaseModel
from typing import Optional, List

class NewGameResponse(BaseModel):
    fen: str
    message: str

class MoveRequest(BaseModel):
    fen: str
    move: str # User's move in SAN or LAN? standard is usually LAN (e2e4) for engines but frontend might send SAN. Let's assume uci for internal logic, but maybe san is easier for display. Let's use UCI for input.
    history: List[str] = [] # List of previous moves in UCI or SAN

class MoveResponse(BaseModel):
    fen: str
    ai_move: str
    message: Optional[str] = None
    game_over: bool = False
    result: Optional[str] = None
