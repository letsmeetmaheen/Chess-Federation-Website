import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { motion } from 'motion/react';
import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react';

const demoMoves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O', 'h3'];
const game = new Chess();
const demoPositions = [game.board()];
const demoMoveSquares: Array<[string, string]> = [];

for (const move of demoMoves) {
  const playedMove = game.move(move);
  demoMoveSquares.push([playedMove.from, playedMove.to]);
  demoPositions.push(game.board());
}

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

const pieceSymbols: Record<string, string> = {
  wk: '♔',
  wq: '♕',
  wr: '♖',
  wb: '♗',
  wn: '♘',
  wp: '♙',
  bk: '♚',
  bq: '♛',
  br: '♜',
  bb: '♝',
  bn: '♞',
  bp: '♟',
};

export default function ChessShowcase() {
  const [moveIndex, setMoveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => (
    typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ));
  const [whiteTime, setWhiteTime] = useState(300);
  const [blackTime, setBlackTime] = useState(300);
  const activeClock = moveIndex % 2 === 0 ? 'white' : 'black';

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setMoveIndex(current => (current + 1) % demoPositions.length);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      if (activeClock === 'white') setWhiteTime(time => Math.max(0, time - 1));
      else setBlackTime(time => Math.max(0, time - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeClock, isPlaying]);

  const currentMove = moveIndex === 0 ? 'Starting position' : demoMoves[moveIndex - 1];
  const progress = (moveIndex / demoMoves.length) * 100;
  const currentSide = activeClock === 'white' ? 'White' : 'Black';
  const lastMoveSquares = demoMoveSquares[moveIndex - 1] || [];
  const formatClock = (time: number) => `${Math.floor(time / 60).toString().padStart(2, '0')}:${(time % 60).toString().padStart(2, '0')}`;

  useEffect(() => {
    if (moveIndex === 0 && isPlaying) {
      setWhiteTime(300);
      setBlackTime(300);
    }
  }, [isPlaying, moveIndex]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9, duration: 0.6 }}
      aria-label="Watch an automatically playing chess game"
      className="relative mx-auto mt-10 w-full max-w-5xl overflow-hidden rounded-[2rem] border border-purple-300/20 bg-gradient-to-br from-slate-950 via-[#111126] to-purple-950 p-4 text-white shadow-2xl shadow-purple-950/30 sm:p-6 lg:p-7"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-1/4 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-amber-300/20 bg-amber-300/10 text-2xl text-amber-200">♞</span>
          <div>
            <p className="text-sm font-bold tracking-wide text-white">ACP Chess Studio</p>
            <p className="text-xs text-slate-400">A live-style opening demo</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-slate-200">
          <span className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse bg-emerald-400' : 'bg-slate-500'}`} />
          {isPlaying ? 'NOW PLAYING' : 'DEMO PAUSED'}
        </div>
      </div>

      <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,500px)_1fr] md:gap-8">
        <div className="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_9rem] sm:gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-2 px-1 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-400">
              <span>Ruy Lopez · Opening</span>
              <span className="truncate text-amber-200">{currentMove}</span>
            </div>

            <div className="grid grid-cols-[12px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_12px] gap-x-1 gap-y-1">
              <div
                role="img"
                aria-label={`Chess opening demonstration, ${currentMove}`}
                className="col-start-2 row-start-1 grid aspect-square grid-cols-8 overflow-hidden rounded-md border-[3px] border-[#57452f] shadow-[0_12px_30px_rgba(0,0,0,0.35)]"
              >
                {demoPositions[moveIndex].flatMap((rank, row) => rank.map((piece, column) => {
                  const isLightSquare = (row + column) % 2 === 0;
                  const square = `${files[column]}${8 - row}`;
                  const isLastMoveSquare = lastMoveSquares.includes(square);
                  return (
                    <div
                      key={`${row}-${column}`}
                      className={`relative flex items-center justify-center font-[Segoe_UI_Symbol] text-[clamp(1.2rem,5vw,2.4rem)] leading-none ${
                        isLastMoveSquare
                          ? isLightSquare ? 'bg-[#e6c46a]' : 'bg-[#aa8845]'
                          : isLightSquare ? 'bg-[#f1dfc1]' : 'bg-[#805b43]'
                      }`}
                    >
                      {piece && (
                        <motion.span
                          key={`${row}-${column}-${piece.color}-${piece.type}-${moveIndex}`}
                          initial={{ scale: 0.8, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          className={piece.color === 'w' ? 'text-white [text-shadow:0_1px_3px_#333]' : 'text-gray-950 [text-shadow:0_1px_1px_#fff8]'}
                        >
                          {pieceSymbols[`${piece.color}${piece.type}`]}
                        </motion.span>
                      )}
                    </div>
                  );
                }))}
              </div>
              <div aria-hidden="true" className="col-start-1 row-start-1 grid grid-rows-8 items-center text-center text-[0.55rem] font-semibold text-amber-100/70">
                {ranks.map(rank => <span key={rank}>{rank}</span>)}
              </div>
              <div aria-hidden="true" className="col-start-2 row-start-2 grid grid-cols-8 text-center text-[0.55rem] font-semibold text-amber-100/70">
                {files.map(file => <span key={file}>{file}</span>)}
              </div>
            </div>
          </div>

          <div
            role="img"
            aria-label={`${activeClock === 'white' ? 'White' : 'Black'} clock is active`}
            className="relative mx-auto w-28 pt-5 sm:w-36"
          >
            <motion.svg
              key={moveIndex}
              viewBox="0 0 64 72"
              aria-hidden="true"
              className="absolute -top-4 z-20 h-12 w-12 drop-shadow-lg sm:h-14 sm:w-14"
              style={{ left: activeClock === 'white' ? '14%' : '53%' }}
              initial={{ opacity: 0, y: 16, rotate: 12, scale: 0.8 }}
              animate={{ opacity: [0, 1, 1, 0], y: [16, 0, 0, 16], rotate: [12, 0, 0, 4], scale: [0.8, 1, 1, 0.95] }}
              transition={{ duration: 0.8, times: [0, 0.25, 0.65, 1] }}
            >
              <path
                d="M27 37V14a5 5 0 0 1 10 0v19l4-7a5 5 0 0 1 9 4l-7 21a14 14 0 0 1-13 9h-5a13 13 0 0 1-11-6L7 44a5 5 0 0 1 8-6l8 8v-6a4 4 0 0 1 4-3Z"
                fill="#ffd1b3"
                stroke="#7c3aed"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </motion.svg>
            <div className="relative rounded-[1.4rem] border-2 border-zinc-500/80 bg-gradient-to-b from-zinc-700 via-zinc-900 to-black p-2 pb-3 shadow-[0_16px_30px_rgba(0,0,0,0.45)]">
              <div className="absolute -top-1 left-1/2 flex w-[78%] -translate-x-1/2">
                <div className={`h-4 flex-1 rounded-l-md border border-gray-300 bg-gradient-to-b from-white to-gray-300 shadow-md transition-transform duration-300 ${activeClock === 'white' ? 'translate-y-1' : '-translate-y-1'}`} />
                <div className={`h-4 flex-1 rounded-r-md border border-gray-300 bg-gradient-to-b from-white to-gray-300 shadow-md transition-transform duration-300 ${activeClock === 'black' ? 'translate-y-1' : '-translate-y-1'}`} />
              </div>
              <div className="mt-4 flex overflow-hidden rounded-md border-2 border-zinc-500 bg-[#cbd3c2] font-mono text-[0.8rem] font-bold tracking-tight text-zinc-900 shadow-inner sm:text-base">
                <span className={`flex-1 px-1 py-2 text-center transition-colors ${activeClock === 'white' ? 'bg-lime-100' : ''}`}>{formatClock(whiteTime)}</span>
                <span className="my-1 w-px bg-zinc-500" />
                <span className={`flex-1 px-1 py-2 text-center transition-colors ${activeClock === 'black' ? 'bg-lime-100' : ''}`}>{formatClock(blackTime)}</span>
              </div>
              <div className="mt-2 flex justify-around text-[0.55rem] font-semibold uppercase tracking-wider text-zinc-200">
                <span className={activeClock === 'white' ? 'text-lime-300' : ''}>White</span>
                <span className={activeClock === 'black' ? 'text-lime-300' : ''}>Black</span>
              </div>
              <div className="mx-auto mt-2 flex w-2/3 justify-between">
                <span className="h-2 w-4 rounded-sm border border-zinc-400 bg-zinc-200 shadow" />
                <span className="h-2 w-4 rounded-sm border border-zinc-400 bg-zinc-200 shadow" />
                <span className="h-2 w-4 rounded-sm border border-zinc-400 bg-zinc-200 shadow" />
              </div>
            </div>
            <p className="mt-2 text-center text-[0.6rem] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Chess clock</p>
          </div>
        </div>

        <div className="text-center md:text-left">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            Chess in motion
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Watch a game unfold</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Follow a legal Ruy Lopez opening as both sides race against the clock. It plays automatically and loops; pause or replay whenever you like.
          </p>

          <div className="mt-5 flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-left md:justify-start">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${activeClock === 'white' ? 'bg-amber-300 shadow-[0_0_12px_#fcd34d]' : 'bg-sky-300 shadow-[0_0_12px_#7dd3fc]'}`} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Now thinking</p>
              <p className="text-sm font-bold text-white">{currentSide} to move <span className="font-normal text-slate-400">· Move {Math.max(1, Math.ceil(moveIndex / 2))}</span></p>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="Chess demo progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10"
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-purple-400 via-blue-400 to-amber-300"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <div className="mt-4 flex justify-center gap-3 md:justify-start">
            <button
              type="button"
              onClick={() => setIsPlaying(playing => !playing)}
              aria-label={isPlaying ? 'Pause chess animation' : 'Play chess animation'}
              aria-pressed={isPlaying}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-950/30 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMoveIndex(0);
                setWhiteTime(300);
                setBlackTime(300);
              }}
              aria-label="Restart chess animation"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
            >
              <RotateCcw className="h-4 w-4" />
              Restart
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
