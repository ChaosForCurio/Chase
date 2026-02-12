import { useState, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import type { Key } from 'chessground/types';
import axios from 'axios';

interface UseChessGameReturn {
    fen: string;
    turn: 'w' | 'b';
    isCheck: boolean;
    isCheckmate: boolean;
    isGameOver: boolean;
    gameResult: string | null;
    winner: 'white' | 'black' | 'draw' | null;
    history: string[];
    capturedByWhite: string[];
    capturedByBlack: string[];
    promotionPending: { from: string; to: string } | null;
    onPromotionSelect: (piece: 'q' | 'r' | 'b' | 'n') => void;
    cancelPromotion: () => void;
    makeMove: (from: string, to: string) => Promise<boolean>;
    resetGame: () => void;
    isLoading: boolean;
    dests: Map<Key, Key[]>;
}

const API_URL = 'http://localhost:8000/api';

export const useChessGame = (): UseChessGameReturn => {
    // We use a ref for the game instance to avoid staleness in async callbacks and effects
    // but we also need state to trigger re-renders.
    const gameRef = useRef(new Chess());
    const [fen, setFen] = useState(gameRef.current.fen());
    const [isLoading, setIsLoading] = useState(false);
    const [promotionPending, setPromotionPending] = useState<{ from: string; to: string } | null>(null);

    // Derived state from game instance
    const [history, setHistory] = useState<string[]>([]);
    const [capturedByWhite, setCapturedByWhite] = useState<string[]>([]);
    const [capturedByBlack, setCapturedByBlack] = useState<string[]>([]);
    const [gameResult, setGameResult] = useState<string | null>(null);
    const [winner, setWinner] = useState<'white' | 'black' | 'draw' | null>(null);

    const updateGameState = useCallback(() => {
        const game = gameRef.current;
        setFen(game.fen());
        setHistory(game.history());

        // Calculate captured pieces
        const historyVerbose = game.history({ verbose: true });
        const whiteCaps: string[] = [];
        const blackCaps: string[] = [];

        historyVerbose.forEach(move => {
            if (move.captured) {
                if (move.color === 'w') {
                    // White captured something (which was black)
                    whiteCaps.push(move.captured);
                } else {
                    // Black captured something (which was white)
                    blackCaps.push(move.captured);
                }
            }
        });
        setCapturedByWhite(whiteCaps);
        setCapturedByBlack(blackCaps);

        // Game Over Logic
        if (game.isGameOver()) {
            if (game.isCheckmate()) {
                setGameResult("Checkmate");
                setWinner(game.turn() === 'w' ? 'black' : 'white');
            } else if (game.isDraw()) {
                setGameResult("Draw");
                setWinner('draw');
            } else if (game.isStalemate()) {
                setGameResult("Stalemate");
                setWinner('draw');
            } else if (game.isThreefoldRepetition()) {
                setGameResult("Threefold Repetition");
                setWinner('draw');
            } else if (game.isInsufficientMaterial()) {
                setGameResult("Insufficient Material");
                setWinner('draw');
            }
        } else {
            setGameResult(null);
            setWinner(null);
        }
    }, []);

    const getDests = (chess: Chess) => {
        const dests = new Map<Key, Key[]>();
        chess.moves({ verbose: true }).forEach(m => {
            const from = m.from as Key;
            const to = m.to as Key;
            if (!dests.has(from)) dests.set(from, []);
            dests.get(from)!.push(to);
        });
        return dests;
    };

    const makeMove = useCallback(async (from: string, to: string): Promise<boolean> => {
        const game = gameRef.current;

        // Check for promotion
        const moves = game.moves({ verbose: true });
        const isPromotion = moves.some(m => m.from === from && m.to === to && m.promotion);

        if (isPromotion) {
            setPromotionPending({ from, to });
            return false; // Wait for user selection
        }

        return executeMove(from, to);
    }, []);

    const executeMove = async (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => {
        const game = gameRef.current;

        try {
            const moveResult = game.move({ from, to, promotion });
            if (!moveResult) return false;

            updateGameState();
            setPromotionPending(null);
        } catch (e) {
            console.error("Invalid move:", e);
            return false;
        }

        setIsLoading(true);

        try {
            // Call API for AI response
            // We send the FEN *after* user move
            const currentFen = game.fen();
            const response = await axios.post(`${API_URL}/move`, {
                fen: currentFen,
                move: game.history({ verbose: true }).pop()?.lan,
                history: game.history({ verbose: true }).map(m => m.lan)
            });

            if (response.data.ai_move) {
                const aiMove = response.data.ai_move;
                try {
                    game.move(aiMove); // UCI format usually works directly or needs parsing
                    updateGameState();
                } catch (aiError) {
                    console.error("Failed to apply AI move:", aiMove, aiError);
                    // Force refresh from server FEN if local apply fails?
                    // For now, let's trust our local logic matches server logic
                }
            } else if (response.data.message && !response.data.game_over) {
                console.warn("AI did not return a move:", response.data.message);
            }
            return true;
        } catch (error) {
            console.error("API error:", error);
            // Optionally undo user move here if strict about server sync
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const onPromotionSelect = (piece: 'q' | 'r' | 'b' | 'n') => {
        if (promotionPending) {
            executeMove(promotionPending.from, promotionPending.to, piece);
        }
    };

    const cancelPromotion = () => {
        setPromotionPending(null);
        // Board might draggable might need reset? Chessground handles this usually by snapping back if we don't update FEN.
        // Since we didn't update FEN, it should snap back on re-render or we can force it.
        updateGameState(); // Re-trigger FEN to snap back
    };

    const resetGame = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}/new-game`);
            gameRef.current = new Chess(response.data.fen);
            updateGameState();
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, [updateGameState]);

    return {
        fen,
        turn: gameRef.current.turn(),
        isCheck: gameRef.current.inCheck(),
        isCheckmate: gameRef.current.isCheckmate(),
        isGameOver: gameRef.current.isGameOver(),
        gameResult,
        winner,
        history,
        capturedByWhite,
        capturedByBlack,
        promotionPending,
        onPromotionSelect,
        cancelPromotion,
        makeMove,
        resetGame,
        isLoading,
        dests: getDests(gameRef.current)
    };
};
