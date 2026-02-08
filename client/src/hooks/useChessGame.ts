import { useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import axios from 'axios';

interface UseChessGameReturn {
    fen: string;
    turn: 'w' | 'b';
    isCheck: boolean;
    isCheckmate: boolean;
    isGameOver: boolean;
    makeMove: (from: string, to: string) => Promise<boolean>;
    resetGame: () => void;
    isLoading: boolean;
    dests: Map<string, string[]>;
}

const API_URL = 'http://localhost:8000/api';

export const useChessGame = (): UseChessGameReturn => {
    const [game, setGame] = useState(new Chess());
    const [fen, setFen] = useState(game.fen());
    const [isLoading, setIsLoading] = useState(false);

    const getDests = (chess: Chess) => {
        const dests = new Map<string, string[]>();
        chess.moves({ verbose: true }).forEach(m => {
            if (!dests.has(m.from)) dests.set(m.from, []);
            dests.get(m.from)!.push(m.to);
        });
        return dests;
    };

    const updateGameState = useCallback((newGame: Chess) => {
        setGame(new Chess(newGame.fen()));
        setFen(newGame.fen());
    }, []);

    const makeMove = useCallback(async (from: string, to: string): Promise<boolean> => {
        const currentFen = game.fen();
        const gameCopy = new Chess(currentFen);

        // 1. Validate and apply move locally (optimistic UI)
        let moveResult;
        try {
            moveResult = gameCopy.move({ from, to, promotion: 'q' });
            if (!moveResult) return false;
            updateGameState(gameCopy);
        } catch (e) {
            console.error("Invalid move:", e);
            return false;
        }

        setIsLoading(true);

        try {
            // 2. Call API for AI response
            const response = await axios.post(`${API_URL}/move`, {
                fen: currentFen,
                move: moveResult.lan, // Use long algebraic notation (e.g., e2e4)
                history: []
            });

            if (response.data.fen) {
                const aiResultGame = new Chess(response.data.fen);
                updateGameState(aiResultGame);
                return true;
            }
            return true;
        } catch (error) {
            console.error("API error:", error);
            // Revert to state before user move
            updateGameState(new Chess(currentFen));
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [game, updateGameState]); // Depend on game state

    // Refined logic for makeMove to handle closure freshness:
    // We should use a ref or just rely on the fact that `game` dependency updates the callback.

    // reset
    const resetGame = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}/new-game`);
            const newGame = new Chess(response.data.fen);
            updateGameState(newGame);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, [updateGameState]);

    return {
        fen,
        turn: game.turn(),
        isCheck: game.inCheck(),
        isCheckmate: game.isCheckmate(),
        isGameOver: game.isGameOver(),
        makeMove,
        resetGame,
        isLoading,
        dests: getDests(game)
    };
};
