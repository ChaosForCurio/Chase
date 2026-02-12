import './App.css'
import 'chessground/assets/chessground.base.css';
import 'chessground/assets/chessground.brown.css';
import 'chessground/assets/chessground.cburnett.css';
import { ChessBoard } from './components/ChessBoard'
import { useChessGame } from './hooks/useChessGame'
import { PromotionModal } from './components/PromotionModal';
import { GameOverDialog } from './components/GameOverDialog';
import { MoveHistory } from './components/MoveHistory';
import { CapturedPieces } from './components/CapturedPieces';

function App() {
  const {
    fen,
    turn,
    isCheck,
    isCheckmate,
    isGameOver,
    gameResult,
    winner,
    history,
    capturedByWhite,
    capturedByBlack,
    promotionPending,
    onPromotionSelect,
    // cancelPromotion, 
    makeMove,
    resetGame,
    isLoading,
    dests
  } = useChessGame();

  const handleMove = async (from: string, to: string) => {
    await makeMove(from, to);
  };

  return (
    <div className="app-container">
      <h1>Chess vs Gemini AI</h1>

      <div className="main-content">
        <div className="game-area">
          <div className="board-wrapper">
            <ChessBoard
              fen={fen}
              onMove={handleMove}
              orientation="white"
              dests={dests}
            />
          </div>

          <div className="status-bar">
            <p className="turn-indicator">
              Turn: <span className={turn === 'w' ? 'turn-white' : 'turn-black'}>
                {turn === 'w' ? 'White (You)' : 'Black (Gemini)'}
              </span>
            </p>
            {isCheck && !isCheckmate && <p className="alert">Check!</p>}
            {isLoading && <p className="loading">Gemini is thinking...</p>}
          </div>
        </div>

        <div className="side-panel">
          <CapturedPieces
            capturedByWhite={capturedByWhite}
            capturedByBlack={capturedByBlack}
          />
          <MoveHistory history={history} />

          <div className="controls">
            <button onClick={resetGame} className="reset-btn">New Game</button>
          </div>
        </div>
      </div>

      <PromotionModal
        isOpen={!!promotionPending}
        onSelect={onPromotionSelect}
        color={turn}
      />

      <GameOverDialog
        isOpen={isGameOver}
        result={gameResult}
        winner={winner}
        onNewGame={resetGame}
      />

    </div>
  )
}

export default App
