import React from 'react';
import './GameOverDialog.css';

interface GameOverDialogProps {
    isOpen: boolean;
    result: string | null; // "Checkmate", "Stalemate", etc.
    winner: 'white' | 'black' | 'draw' | null;
    onNewGame: () => void;
}

export const GameOverDialog: React.FC<GameOverDialogProps> = ({ isOpen, result, winner, onNewGame }) => {
    if (!isOpen) return null;

    return (
        <div className="game-over-overlay">
            <div className="game-over-dialog">
                <h2>Game Over</h2>
                <p className="result-text">{result}</p>
                <p className="winner-text">
                    {winner === 'white' && 'White Wins!'}
                    {winner === 'black' && 'Black Wins!'}
                    {winner === 'draw' && 'Draw!'}
                </p>
                <button onClick={onNewGame} className="new-game-btn">Play Again</button>
            </div>
        </div>
    );
};
