import React, { useEffect, useRef } from 'react';
import { Chessground } from 'chessground';
import type { Key } from 'chessground/types';
// Note: You might need to install chessground types or assets manually if not included.
// Also chessground standard theme might need specific CSS import.

import type { Api } from 'chessground/api';
import type { Config } from 'chessground/config';

interface ChessBoardProps {
    fen: string;
    onMove: (from: string, to: string) => void;
    orientation?: 'white' | 'black';
    turnColor?: 'white' | 'black';
    dests?: Map<Key, Key[]>;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({ fen, onMove, orientation = 'white', dests }) => {
    const ref = useRef<HTMLDivElement>(null);
    const api = useRef<Api | null>(null);


    useEffect(() => {
        if (ref.current && !api.current) {
            const config: Config = {
                fen,
                orientation,
                movable: {
                    color: (fen.split(' ')[1] === 'w' ? 'white' : 'black'),
                    free: false,
                    dests,
                    events: {
                        after: (orig, dest) => {
                            onMove(orig, dest);
                        }
                    }
                }
            };
            api.current = Chessground(ref.current, config);
        } else if (api.current) {
            api.current.set({ fen, movable: { dests, color: (fen.split(' ')[1] === 'w' ? 'white' : 'black') } });
        }
    }, [fen, orientation, onMove, dests]);


    // Update movable color/dests
    // We should pass valid moves to chessground for better UX

    return (
        <div style={{ height: '600px', width: '600px' }} ref={ref} />
    );
};

