import './App.css'
import { ChessBoard } from './components/ChessBoard'
import { useChessGame } from './hooks/useChessGame'

function App() {
  console.log("App component rendering");
  const { fen, turn, isCheck, isCheckmate, isGameOver, makeMove, resetGame, isLoading, dests } = useChessGame(); // Uncommon


  const handleMove = async (from: string, to: string) => {
    await makeMove(from, to);
  };


  return (
    <div className="app-container">
      <h1>Chess vs Gemini AI (FULL)</h1>
      <p>FEN: {fen}</p>

      <div className="game-container">
        <div className="board-wrapper">
          <ChessBoard
            fen={fen}
            onMove={handleMove}
            orientation="white"
            dests={dests}
          />
        </div>
        <div className="info-panel">
          <div className="status">
            <h2>Game Status</h2>
            <p>Turn: {turn === 'w' ? 'White (You)' : 'Black (Gemini)'}</p>
            {isCheck && <p className="alert">Check!</p>}
            {isCheckmate && <p className="alert">Checkmate!</p>}
            {isGameOver && !isCheckmate && <p>Game Over (Draw/Stalemate)</p>}
            {isLoading && <p className="loading">Gemini is thinking...</p>}
          </div>
          <button onClick={resetGame} className="reset-btn">New Game</button>
        </div>
      </div>

    </div>
  )
}

export default App
