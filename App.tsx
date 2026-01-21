
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GRID_SIZE, INITIAL_MOVES, GameState, FruitType, Cell, FRUIT_COLORS } from './types';
import { initializeBoard, findMatches, applyGravity } from './gameLogic';
import { getFruitEncouragement, getFruitFact } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    board: initializeBoard(),
    score: 0,
    moves: INITIAL_MOVES,
    isProcessing: false,
    selectedCell: null,
    highScore: parseInt(localStorage.getItem('fruitFusionHighScore') || '0'),
  });

  const [aiMessage, setAiMessage] = useState<string>("Welcome to Fruit Fusion! Swap to match 3.");
  const [fruitFact, setFruitFact] = useState<string>("");
  const processingRef = useRef(false);

  // Load a fruit fact on start
  useEffect(() => {
    const loadFact = async () => {
      const fact = await getFruitFact();
      setFruitFact(fact);
    };
    loadFact();
  }, []);

  // Persist high score
  useEffect(() => {
    if (gameState.score > gameState.highScore) {
      setGameState(prev => ({ ...prev, highScore: prev.score }));
      localStorage.setItem('fruitFusionHighScore', gameState.score.toString());
    }
  }, [gameState.score, gameState.highScore]);

  const processMatches = useCallback(async (currentBoard: (Cell | null)[][], scoreMultiplier = 1) => {
    const matches = findMatches(currentBoard);
    if (matches.length === 0) {
      setGameState(prev => ({ ...prev, isProcessing: false, board: currentBoard }));
      processingRef.current = false;
      return;
    }

    // Sound effect could go here
    const matchedTypes = matches.map(m => currentBoard[m.row][m.col]?.type).filter(Boolean) as FruitType[];
    const dominantFruit = matchedTypes[0];

    // Mark matched as null
    const boardWithNulls = currentBoard.map(row => [...row]);
    matches.forEach(m => { boardWithNulls[m.row][m.col] = null; });
    
    setGameState(prev => ({ 
      ...prev, 
      board: boardWithNulls, 
      score: prev.score + (matches.length * 10 * scoreMultiplier) 
    }));

    // If it's a big combo, ask Gemini for excitement
    if (matches.length >= 4) {
      getFruitEncouragement(gameState.score + matches.length * 10, dominantFruit).then(setAiMessage);
    }

    // Wait for pop animation
    await new Promise(r => setTimeout(r, 400));

    // Apply gravity
    const { newBoard } = applyGravity(boardWithNulls);
    setGameState(prev => ({ ...prev, board: newBoard }));

    // Wait for fall animation
    await new Promise(r => setTimeout(r, 400));

    // Recursive check for cascade matches
    await processMatches(newBoard, scoreMultiplier + 1);
  }, [gameState.score]);

  const handleCellClick = async (row: number, col: number) => {
    if (gameState.isProcessing || gameState.moves <= 0) return;

    if (!gameState.selectedCell) {
      setGameState(prev => ({ ...prev, selectedCell: { row, col } }));
    } else {
      const { row: r1, col: c1 } = gameState.selectedCell;
      const r2 = row;
      const c2 = col;

      const isAdjacent = (Math.abs(r1 - r2) === 1 && c1 === c2) || (Math.abs(c1 - c2) === 1 && r1 === r2);

      if (isAdjacent) {
        processingRef.current = true;
        setGameState(prev => ({ ...prev, isProcessing: true, moves: prev.moves - 1 }));

        const newBoard = gameState.board.map(rowArr => [...rowArr]);
        const temp = newBoard[r1][c1];
        newBoard[r1][c1] = { ...newBoard[r2][c2]!, row: r1, col: c1 };
        newBoard[r2][c2] = { ...temp!, row: r2, col: c2 };

        const matches = findMatches(newBoard);
        if (matches.length > 0) {
          setGameState(prev => ({ ...prev, board: newBoard, selectedCell: null }));
          await processMatches(newBoard);
        } else {
          // Revert swap
          setGameState(prev => ({ ...prev, board: newBoard, selectedCell: null }));
          await new Promise(r => setTimeout(r, 300));
          const revertedBoard = gameState.board.map(rowArr => [...rowArr]);
          setGameState(prev => ({ 
            ...prev, 
            board: revertedBoard, 
            isProcessing: false, 
            moves: prev.moves + 1 // Refund move if no match
          }));
          processingRef.current = false;
        }
      } else {
        setGameState(prev => ({ ...prev, selectedCell: { row, col } }));
      }
    }
  };

  const resetGame = () => {
    setGameState({
      board: initializeBoard(),
      score: 0,
      moves: INITIAL_MOVES,
      isProcessing: false,
      selectedCell: null,
      highScore: parseInt(localStorage.getItem('fruitFusionHighScore') || '0'),
    });
    setAiMessage("Game reset! Good luck, fruit master!");
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-pink-100 via-white to-orange-100">
      {/* Header Info */}
      <div className="w-full max-w-lg mb-4 flex flex-col gap-2">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-pink-500 drop-shadow-sm">
              Fruit Fusion
            </h1>
            <p className="text-gray-500 font-medium">High Score: {gameState.highScore}</p>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-2xl font-bold text-orange-600 bg-orange-50 px-4 py-1 rounded-full border-2 border-orange-200">
              Moves: {gameState.moves}
            </div>
            <div className="text-3xl font-extrabold text-pink-600 mt-1">
              {gameState.score.toLocaleString()}
            </div>
          </div>
        </div>
        
        {/* AI Assistant Banner */}
        <div className="bg-white/80 backdrop-blur border-2 border-pink-200 p-3 rounded-2xl shadow-sm flex items-center gap-3 animate-bounce-subtle">
          <div className="text-3xl">🥝</div>
          <div className="flex-1">
            <p className="text-xs font-bold text-pink-400 uppercase tracking-widest">Kiwi Assistant</p>
            <p className="text-sm text-gray-700 font-medium leading-tight">"{aiMessage}"</p>
          </div>
        </div>
      </div>

      {/* Main Board Container */}
      <div className="relative p-3 bg-white/40 backdrop-blur rounded-3xl border-4 border-white shadow-2xl">
        <div 
          className="grid gap-1.5"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(90vw, 480px)',
            height: 'min(90vw, 480px)'
          }}
        >
          {gameState.board.flat().map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} className="w-full h-full bg-pink-50 rounded-lg" />;
            
            const isSelected = gameState.selectedCell?.row === cell.row && gameState.selectedCell?.col === cell.col;
            
            return (
              <button
                key={cell.id}
                onClick={() => handleCellClick(cell.row, cell.col)}
                disabled={gameState.isProcessing}
                className={`
                  relative w-full h-full rounded-xl flex items-center justify-center text-3xl sm:text-4xl
                  transition-all duration-300 transform
                  ${isSelected ? 'scale-110 z-10 border-4 border-white shadow-lg ring-4 ring-orange-400' : 'hover:scale-105 active:scale-95 shadow-md border-2 border-white'}
                  bg-gradient-to-br ${FRUIT_COLORS[cell.type]}
                  fruit-enter
                `}
              >
                <span className="drop-shadow-md">{cell.type}</span>
                {isSelected && <div className="absolute inset-0 rounded-xl bg-white/20 animate-pulse" />}
              </button>
            );
          })}
        </div>

        {/* Game Over Overlay */}
        {gameState.moves <= 0 && !gameState.isProcessing && (
          <div className="absolute inset-0 z-50 bg-white/90 flex flex-col items-center justify-center rounded-2xl p-6 text-center animate-in fade-in zoom-in duration-300">
            <h2 className="text-5xl font-black text-pink-600 mb-2">Game Over!</h2>
            <p className="text-xl text-gray-600 mb-6">You fusioned a score of <span className="font-bold text-orange-500">{gameState.score}</span></p>
            <button 
              onClick={resetGame}
              className="bg-gradient-to-r from-pink-500 to-orange-500 text-white font-bold py-4 px-12 rounded-full text-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 active:translate-y-0"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-8 max-w-lg w-full">
        <div className="bg-orange-50/80 p-4 rounded-2xl border border-orange-100">
          <h3 className="text-sm font-bold text-orange-400 uppercase mb-1">Fruit Fact</h3>
          <p className="text-sm text-gray-600 italic">
            {fruitFact || "Matching 4 or more fruits creates juicy cascades!"}
          </p>
        </div>
      </div>

      {/* Mobile Sticky CTA */}
      <div className="fixed bottom-4 right-4 md:static md:mt-4">
        <button 
          onClick={resetGame}
          className="bg-white text-gray-600 font-bold p-3 rounded-full shadow-lg border-2 border-gray-100 flex items-center gap-2 hover:bg-gray-50 transition-colors"
        >
          <span className="text-xl">🔄</span>
          <span className="hidden md:inline">Reset Game</span>
        </button>
      </div>
    </div>
  );
};

export default App;
