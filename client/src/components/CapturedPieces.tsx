import React from 'react';
import './CapturedPieces.css';

interface CapturedPiecesProps {
    capturedByWhite: string[]; // e.g. ['p', 'n'] (black pieces captured by white)
    capturedByBlack: string[]; // e.g. ['P', 'Q'] (white pieces captured by black)
}

const pieceSymbols: Record<string, string> = {
    p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚', // Black pieces
    P: '♙', N: '♘', B: '♗', R: '♖', Q: '♕', K: '♔'  // White pieces
};

export const CapturedPieces: React.FC<CapturedPiecesProps> = ({ capturedByWhite, capturedByBlack }) => {
    return (
        <div className="captured-pieces-container">
            <div className="captured-row">
                <span className="label">White Captured:</span>
                <div className="pieces">
                    {capturedByWhite.map((p, i) => (
                        <span key={i} className="captured-piece black-piece">{pieceSymbols[p.toLowerCase()]}</span>
                    ))}
                </div>
            </div>
            <div className="captured-row">
                <span className="label">Black Captured:</span>
                <div className="pieces">
                    {capturedByBlack.map((p, i) => (
                        <span key={i} className="captured-piece white-piece">{pieceSymbols[p.toUpperCase()]}</span>
                    ))}
                </div>
            </div>
        </div>
    );
};
