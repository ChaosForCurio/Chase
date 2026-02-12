import React from 'react';
import './PromotionModal.css'; // We'll create this css file next

interface PromotionModalProps {
    isOpen: boolean;
    onSelect: (piece: 'q' | 'r' | 'b' | 'n') => void;
    color: 'w' | 'b';
}

export const PromotionModal: React.FC<PromotionModalProps> = ({ isOpen, onSelect, color }) => {
    if (!isOpen) return null;

    const pieces: { type: 'q' | 'r' | 'b' | 'n'; label: string }[] = [
        { type: 'q', label: 'Queen' },
        { type: 'r', label: 'Rook' },
        { type: 'b', label: 'Bishop' },
        { type: 'n', label: 'Knight' },
    ];

    return (
        <div className="promotion-modal-overlay">
            <div className="promotion-modal">
                <h3>Promote Pawn</h3>
                <div className="promotion-options">
                    {pieces.map((p) => (
                        /* Simple text buttons for now, can be replaced with icons */
                        <button key={p.type} onClick={() => onSelect(p.type)} className={`piece-btn ${color}`}>
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
