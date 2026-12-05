import React, { useState, useEffect } from 'react';
import { Gamepad2, RotateCw, Brain } from 'lucide-react';
import confetti from 'canvas-confetti';
import { haptic } from '../../../utils/haptics';
import { QuizApp } from './QuizApp';

type GameMode = 'quiz' | 'memory' | 'tictactoe';

const MEMORY_ICONS = ['Python', 'SQL', 'Scikit-learn', 'Streamlit', 'RandomForest', 'Pandas', 'NumPy', 'TrOCR'];

export const GamesApp: React.FC = () => {
  const [activeGame, setActiveGame] = useState<GameMode>('quiz');

  // ==================== MEMORY GAME ====================
  const [cards, setCards] = useState<{ id: number; value: string; flipped: boolean; matched: boolean }[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const initMemoryGame = () => {
    const deck = [...MEMORY_ICONS, ...MEMORY_ICONS]
      .sort(() => Math.random() - 0.5)
      .map((val, idx) => ({ id: idx, value: val, flipped: false, matched: false }));
    setCards(deck);
    setFlippedIndices([]);
    setMoves(0);
  };

  useEffect(() => {
    if (activeGame === 'memory') initMemoryGame();
  }, [activeGame]);

  const handleCardClick = (idx: number) => {
    if (flippedIndices.length === 2 || cards[idx].flipped || cards[idx].matched) return;

    haptic('click');
    const newCards = [...cards];
    newCards[idx].flipped = true;
    setCards(newCards);

    const newFlipped = [...flippedIndices, idx];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      if (newCards[first].value === newCards[second].value) {
        newCards[first].matched = true;
        newCards[second].matched = true;
        setCards(newCards);
        setFlippedIndices([]);
        haptic('success');

        if (newCards.every(c => c.matched)) confetti({ particleCount: 80, spread: 60 });
      } else {
        setTimeout(() => {
          newCards[first].flipped = false;
          newCards[second].flipped = false;
          setCards(newCards);
          setFlippedIndices([]);
        }, 900);
      }
    }
  };

  // ==================== TIC TAC TOE ====================
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [winner, setWinner] = useState<string | null>(null);

  const checkWinner = (b: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (const [a, c, d] of lines) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    if (b.every(x => x !== null)) return 'Draw';
    return null;
  };

  const handleTttClick = (i: number) => {
    if (board[i] || winner) return;
    haptic('click');
    const newBoard = [...board];
    newBoard[i] = 'X';
    setBoard(newBoard);

    const win = checkWinner(newBoard);
    if (win) {
      setWinner(win);
      if (win === 'X') confetti({ particleCount: 60 });
      return;
    }

    // Simple AI move
    setTimeout(() => {
      const emptyIndices = newBoard
        .map((val, idx) => (val === null ? idx : null))
        .filter((val) => val !== null) as number[];

      if (emptyIndices.length > 0) {
        const aiPick = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        newBoard[aiPick] = 'O';
        setBoard([...newBoard]);
        const aiWin = checkWinner(newBoard);
        if (aiWin) setWinner(aiWin);
      }
    }, 300);
  };

  const resetTtt = () => {
    haptic('click');
    setBoard(Array(9).fill(null));
    setWinner(null);
  };

  return (
    <div className="games-surface h-full w-full flex flex-col bg-neutral-950/90 text-neutral-100 overflow-hidden select-text">
      {/* Top Bar */}
      <div className="p-3 border-b border-neutral-800 bg-neutral-900/40 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-white">Game Center</span>
        </div>

        <div className="flex items-center gap-1.5 bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-xs">
          <button
            onClick={() => { haptic('click'); setActiveGame('quiz'); }}
            className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeGame === 'quiz' ? 'bg-neutral-800 text-cyan-400 font-bold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>AI Quiz (30 Qs)</span>
          </button>
          <button
            onClick={() => { haptic('click'); setActiveGame('memory'); }}
            className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
              activeGame === 'memory' ? 'bg-neutral-800 text-cyan-400 font-bold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Neural Match
          </button>
          <button
            onClick={() => { haptic('click'); setActiveGame('tictactoe'); }}
            className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
              activeGame === 'tictactoe' ? 'bg-neutral-800 text-cyan-400 font-bold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            AI Tic-Tac-Toe
          </button>
        </div>
      </div>

      {/* Game Content */}
      <div className="flex-1 overflow-hidden">
        {activeGame === 'quiz' ? (
          <QuizApp />
        ) : activeGame === 'memory' ? (
          <div className="h-full overflow-y-auto p-4 sm:p-6 flex flex-col items-center justify-center">
            <div className="w-full max-w-md space-y-4 text-center">
              <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
                <span>Moves: <strong className="text-white font-mono">{moves}</strong></span>
                <button
                  onClick={initMemoryGame}
                  className="px-2 h-6 rounded bg-neutral-800 hover:bg-neutral-700 text-cyan-400 flex items-center gap-1 text-[11px] cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  Restart
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {cards.map((card, idx) => {
                  const isRevealed = card.flipped || card.matched;
                  return (
                    <button
                      key={card.id}
                      onClick={() => handleCardClick(idx)}
                      className={`aspect-square rounded-md text-[11px] font-medium border transition-colors flex items-center justify-center p-1 cursor-pointer ${
                        card.matched
                          ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-400'
                          : isRevealed
                          ? 'bg-neutral-800 border-cyan-500 text-cyan-300'
                          : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 text-neutral-600'
                      }`}
                    >
                      {isRevealed ? card.value : '?'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Tic Tac Toe */
          <div className="h-full overflow-y-auto p-4 sm:p-6 flex flex-col items-center justify-center">
            <div className="w-full max-w-xs space-y-4 text-center">
              <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
                <span>Playing vs: <strong className="text-cyan-400">Abinash AI</strong></span>
                <button
                  onClick={resetTtt}
                  className="px-2 h-6 rounded bg-neutral-800 hover:bg-neutral-700 text-cyan-400 flex items-center gap-1 text-[11px] cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 bg-neutral-950 p-1.5 rounded-md border border-neutral-800">
                {board.map((cell, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleTttClick(idx)}
                    className="aspect-square rounded bg-neutral-900 border border-neutral-800 hover:border-cyan-500/50 text-2xl font-medium transition-colors flex items-center justify-center cursor-pointer text-white"
                  >
                    <span className={cell === 'X' ? 'text-cyan-400' : 'text-amber-400'}>{cell}</span>
                  </button>
                ))}
              </div>

              {winner && (
                <div className="p-2.5 rounded-md bg-neutral-900 border border-neutral-800 text-[11.5px] font-medium text-cyan-300">
                  {winner === 'Draw'
                    ? 'Game ended in a Draw!'
                    : winner === 'X'
                    ? 'You defeated Abinash AI'
                    : 'Abinash AI wins this round'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GamesApp;
