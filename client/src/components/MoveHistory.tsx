import React, { useEffect, useRef } from 'react';
import './MoveHistory.css';

interface MoveHistoryProps {
    history: string[]; // SAN (Standard Algebraic Notation) strings e.g. "e4", "Nf3"
}

export const MoveHistory: React.FC<MoveHistoryProps> = ({ history }) => {
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [history]);

    // Group into pairs (white, black)
    const moves: { white: string; black?: string }[] = [];
    for (let i = 0; i < history.length; i += 2) {
        moves.push({
            white: history[i],
            black: history[i + 1],
        });
    }

    return (
        <div className="move-history-container">
            <h3>History</h3>
            <div className="move-list" ref={listRef}>
                <div className="move-row header">
                    <span>#</span>
                    <span>White</span>
                    <span>Black</span>
                </div>
                {moves.map((move, index) => (
                    <div key={index} className="move-row">
                        <span className="move-number">{index + 1}.</span>
                        <span className="move-white">{move.white}</span>
                        <span className="move-black">{move.black || ''}</span>
                    </div>
                ))}
                {history.length === 0 && <p className="no-moves">No moves yet</p>}
            </div>
        </div>
    );
};
