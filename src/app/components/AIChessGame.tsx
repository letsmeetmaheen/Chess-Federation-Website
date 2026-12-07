import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Clock, RotateCcw, Flag, Trophy, Crown, Cpu, User, Settings, Zap, AlertCircle, Copy } from 'lucide-react';
import { Chess } from 'chess.js';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

// Chess piece unicode
const PIECES = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', // White
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟', // Black
};

type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P' | 'k' | 'q' | 'r' | 'b' | 'n' | 'p' | '';
type Square = [number, number];
type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert' | 'grandmaster';
type PlayerColor = 'white' | 'black';
type EngineStatus = 'loading' | 'ready' | 'error';
type BoardThemeKey = 'classic' | 'ocean' | 'rose' | 'slate' | 'violet' | 'emerald' | 'copper' | 'ice' | 'sand' | 'midnight';
type ChessAppearance = {
  boardTheme: BoardThemeKey;
  whitePieceColor: string;
  blackPieceColor: string;
};

const APPEARANCE_STORAGE_KEY = 'acp-ai-chess-appearance-v1';
const DEFAULT_APPEARANCE: ChessAppearance = {
  boardTheme: 'classic',
  whitePieceColor: '#f8fafc',
  blackPieceColor: '#111827',
};
const BOARD_THEMES: Record<BoardThemeKey, { name: string; light: string; dark: string }> = {
  classic: { name: 'Classic', light: '#e8d5b5', dark: '#52734d' },
  ocean: { name: 'Ocean', light: '#c6dff5', dark: '#285f8f' },
  rose: { name: 'Rose', light: '#f1cadd', dark: '#9b3f68' },
  slate: { name: 'Slate', light: '#cbd5e1', dark: '#526176' },
  violet: { name: 'Violet', light: '#d8cff0', dark: '#665092' },
  emerald: { name: 'Emerald', light: '#c5e6cf', dark: '#327353' },
  copper: { name: 'Copper', light: '#edc5a3', dark: '#9c583a' },
  ice: { name: 'Ice', light: '#c8e3e8', dark: '#417989' },
  sand: { name: 'Sand', light: '#e4d4a9', dark: '#81713e' },
  midnight: { name: 'Midnight', light: '#bccce0', dark: '#344a72' },
};

const readChessAppearance = (): ChessAppearance => {
  try {
    const saved = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    return saved ? { ...DEFAULT_APPEARANCE, ...JSON.parse(saved) } : DEFAULT_APPEARANCE;
  } catch {
    return DEFAULT_APPEARANCE;
  }
};

interface AIChessGameProps {
  onExit: () => void;
}

const toPieceBoard = (game: Chess): PieceType[][] => game.board().map(row => row.map(piece => {
  if (!piece) return '';
  return (piece.color === 'w' ? piece.type.toUpperCase() : piece.type) as PieceType;
}));

const FILES = 'abcdefgh';
const toSquareName = (row: number, col: number) => `${FILES[col]}${8 - row}`;
const fromSquareName = (square: string): Square => [8 - Number(square[1]), FILES.indexOf(square[0])];

const ENGINE_SETTINGS: Record<Difficulty, { skill: number; depth: number; time: number }> = {
  beginner: { skill: 0, depth: 5, time: 350 },
  easy: { skill: 4, depth: 8, time: 550 },
  medium: { skill: 9, depth: 12, time: 900 },
  hard: { skill: 14, depth: 16, time: 1400 },
  expert: { skill: 18, depth: 20, time: 2200 },
  grandmaster: { skill: 20, depth: 24, time: 3500 },
};

export default function AIChessGame({ onExit }: AIChessGameProps) {
  const chessRef = useRef(new Chess());
  const engineRef = useRef<Worker | null>(null);
  const engineRequestIdRef = useRef(0);
  const engineMoveHandlerRef = useRef<(move: string) => void>(() => {});
  const moveSoundContextRef = useRef<AudioContext | null>(null);
  const [board, setBoard] = useState<PieceType[][]>(() => toPieceBoard(chessRef.current));
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [validMoves, setValidMoves] = useState<Square[]>([]);
  const [currentTurn, setCurrentTurn] = useState<'white' | 'black'>('white');
  const [playerColor, setPlayerColor] = useState<PlayerColor>('white');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [appearance, setAppearance] = useState<ChessAppearance>(readChessAppearance);

  useEffect(() => {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(appearance));
  }, [appearance]);
  const [engineStatus, setEngineStatus] = useState<EngineStatus>('loading');
  const [isThinking, setIsThinking] = useState(false);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: string; to: string } | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [capturedPieces, setCapturedPieces] = useState<{ white: PieceType[], black: PieceType[] }>({ white: [], black: [] });
  
  // Time controls
  const [timeControl, setTimeControl] = useState<number>(600); // 10 minutes default
  const [whiteTime, setWhiteTime] = useState<number>(600);
  const [blackTime, setBlackTime] = useState<number>(600);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showSettings, setShowSettings] = useState(true);
  
  // Game state
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'white' | 'black' | 'draw' | null>(null);
  const [checkmate, setCheckmate] = useState(false);
  const [gameEndReason, setGameEndReason] = useState<'checkmate' | 'timeout' | 'resignation' | 'draw' | null>(null);
  const [inCheck, setInCheck] = useState<'white' | 'black' | null>(null);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer effect
  useEffect(() => {
    if (isTimerRunning && gameStarted && !gameOver) {
      timerRef.current = setInterval(() => {
        if (currentTurn === 'white') {
          setWhiteTime(prev => {
            if (prev <= 1) {
              endGame('black', 'timeout');
              return 0;
            }
            return prev - 1;
          });
        } else {
          setBlackTime(prev => {
            if (prev <= 1) {
              endGame('white', 'timeout');
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, currentTurn, gameStarted, gameOver]);

  // Load Stockfish once in a local browser worker so its calculations never block the board UI.
  useEffect(() => {
    const engine = new Worker('/stockfish/stockfish-19-lite-single.js');
    engineRef.current = engine;
    engine.onmessage = (event: MessageEvent) => {
      const raw = event.data;
      const line = (typeof raw === 'string' ? raw : String(raw?.data ?? raw?.line ?? '')).trim();
      if (line.includes('uciok')) {
        engine.postMessage('isready');
      } else if (line.includes('readyok')) {
        setEngineStatus('ready');
      } else if (line.startsWith('bestmove ')) {
        engineMoveHandlerRef.current(line.split(/\s+/)[1] || '(none)');
      }
    };
    engine.onerror = () => {
      setEngineStatus('error');
      setIsThinking(false);
      setIsTimerRunning(false);
      toast.error('Stockfish could not load. Refresh the page to restart the chess engine.');
    };
    engine.postMessage('uci');

    return () => {
      engineRequestIdRef.current += 1;
      engine.postMessage('stop');
      engine.terminate();
      engineRef.current = null;
    };
  }, []);

  // AI move effect
  useEffect(() => {
    if (currentTurn !== playerColor && !gameOver && gameStarted && engineStatus === 'ready') {
      setIsTimerRunning(true);
      setIsThinking(true);
      const engine = engineRef.current;
      if (!engine) return;
      const requestId = ++engineRequestIdRef.current;
      const settings = ENGINE_SETTINGS[difficulty];
      engineMoveHandlerRef.current = (uciMove) => {
        if (requestId !== engineRequestIdRef.current) return;
        setIsThinking(false);
        if (uciMove === '(none)' || uciMove.length < 4) {
          finishGameFromPosition();
          return;
        }
        try {
          const played = chessRef.current.move({
            from: uciMove.slice(0, 2) as any,
            to: uciMove.slice(2, 4) as any,
            promotion: (uciMove[4] || 'q') as 'q' | 'r' | 'b' | 'n',
          });
          commitMove(played);
        } catch (error) {
          console.error('Stockfish returned an illegal move:', uciMove, error);
          setEngineStatus('error');
          toast.error('Chess engine returned an invalid move. Please start a new game.');
        }
      };
      engine.postMessage(`setoption name Skill Level value ${settings.skill}`);
      engine.postMessage('ucinewgame');
      engine.postMessage(`position fen ${chessRef.current.fen()}`);
      engine.postMessage(`go depth ${settings.depth} movetime ${settings.time}`);
    }

    return () => {
      if (currentTurn !== playerColor) engineRef.current?.postMessage('stop');
    };
  }, [currentTurn, gameOver, gameStarted, engineStatus, difficulty, playerColor]);

  const startGame = () => {
    if (typeof window !== 'undefined' && 'AudioContext' in window) {
      moveSoundContextRef.current ??= new AudioContext();
      void moveSoundContextRef.current.resume();
    }
    setWhiteTime(timeControl);
    setBlackTime(timeControl);
    setGameStarted(true);
    setShowSettings(false);
    setIsTimerRunning(true);
    if (playerColor === 'black') setCurrentTurn(chessRef.current.turn() === 'w' ? 'white' : 'black');
    toast.success('Game Started!', { description: 'Good luck!' });
  };

  const resetGame = () => {
    engineRequestIdRef.current += 1;
    engineRef.current?.postMessage('stop');
    engineRef.current?.postMessage('ucinewgame');
    chessRef.current.reset();
    setBoard(toPieceBoard(chessRef.current));
    setSelectedSquare(null);
    setValidMoves([]);
    setCurrentTurn('white');
    setMoveHistory([]);
    setCapturedPieces({ white: [], black: [] });
    setWhiteTime(timeControl);
    setBlackTime(timeControl);
    setGameOver(false);
    setWinner(null);
    setCheckmate(false);
    setGameEndReason(null);
    setInCheck(null);
    setPendingPromotion(null);
    setIsThinking(false);
    setGameStarted(false);
    setShowSettings(true);
    setIsTimerRunning(false);
  };

  const playMoveSound = (check: boolean) => {
    try {
      if (!moveSoundContextRef.current && typeof window !== 'undefined' && 'AudioContext' in window) {
        moveSoundContextRef.current = new AudioContext();
      }
      const context = moveSoundContextRef.current;
      if (!context) return;
      if (context.state === 'suspended') void context.resume();

      const playTone = (frequency: number, startAt: number, duration: number) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.12, startAt + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + duration);
      };

      const now = context.currentTime;
      playTone(check ? 760 : 520, now, 0.11);
      if (check) playTone(980, now + 0.12, 0.15);
    } catch (error) {
      console.warn('Move sound could not be played:', error);
    }
  };

  const endGame = (winner: 'white' | 'black' | 'draw', reason: 'checkmate' | 'timeout' | 'resignation' | 'draw') => {
    setGameOver(true);
    setWinner(winner);
    setGameEndReason(reason);
    setIsTimerRunning(false);
    
    if (reason === 'checkmate') {
      setCheckmate(true);
      toast.success(`Checkmate! ${winner === playerColor ? 'You' : 'AI'} won!`);
    } else if (reason === 'timeout') {
      toast.error(`Time's up! ${winner === playerColor ? 'You' : 'AI'} won!`);
    } else if (reason === 'resignation') {
      toast.info('You resigned. The AI wins.');
    } else if (reason === 'draw') {
      toast.info('Draw game');
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isWhitePiece = (piece: PieceType): boolean => {
    return piece !== '' && piece === piece.toUpperCase();
  };

  const isBlackPiece = (piece: PieceType): boolean => {
    return piece !== '' && piece === piece.toLowerCase();
  };

  const getLegalMoves = (row: number, col: number): Square[] => {
    const from = toSquareName(row, col) as any;
    return chessRef.current.moves({ square: from, verbose: true }).map(move => fromSquareName(move.to));
  };

  const handleSquareClick = (row: number, col: number) => {
    if (gameOver || !gameStarted || currentTurn !== playerColor || isThinking) return;

    const piece = board[row][col];
    const isPlayerPiece = (candidate: PieceType) => playerColor === 'white' ? isWhitePiece(candidate) : isBlackPiece(candidate);

    if (selectedSquare) {
      const [fromRow, fromCol] = selectedSquare;
      const from = toSquareName(fromRow, fromCol);
      const to = toSquareName(row, col);
      const matchingMoves = chessRef.current.moves({ square: from as any, verbose: true }).filter(move => move.to === to);

      if (matchingMoves.some(move => move.promotion)) {
        setPendingPromotion({ from, to });
      } else if (matchingMoves.length > 0) {
        makeMove(fromRow, fromCol, row, col);
      } else if (piece && isPlayerPiece(piece)) {
        setSelectedSquare([row, col]);
        setValidMoves(getLegalMoves(row, col));
      } else {
        setSelectedSquare(null);
        setValidMoves([]);
      }
    } else if (piece && isPlayerPiece(piece)) {
      setSelectedSquare([row, col]);
      setValidMoves(getLegalMoves(row, col));
    }
  };

  const commitMove = (move: ReturnType<Chess['move']>) => {
    const givesCheck = chessRef.current.isCheck();
    setBoard(toPieceBoard(chessRef.current));
    setCurrentTurn(chessRef.current.turn() === 'w' ? 'white' : 'black');
    setInCheck(givesCheck ? (chessRef.current.turn() === 'w' ? 'white' : 'black') : null);
    playMoveSound(givesCheck);
    setSelectedSquare(null);
    setValidMoves([]);
    setPendingPromotion(null);
    setMoveHistory(chessRef.current.history({ verbose: true }).map((historyMove, index) => {
      const number = Math.ceil((index + 1) / 2);
      return historyMove.color === 'w' ? `${number}. ${historyMove.san}` : `${number}... ${historyMove.san}`;
    }));
    if (move.captured) {
      const capturedSymbol = move.color === 'w' ? move.captured.toLowerCase() : move.captured.toUpperCase();
      setCapturedPieces(previous => move.color === 'w'
        ? { ...previous, black: [...previous.black, capturedSymbol as PieceType] }
        : { ...previous, white: [...previous.white, capturedSymbol as PieceType] });
    }

    if (chessRef.current.isCheckmate()) {
      endGame(move.color === 'w' ? 'white' : 'black', 'checkmate');
    } else if (chessRef.current.isGameOver()) {
      endGame('draw', 'draw');
    } else {
      setIsTimerRunning(chessRef.current.turn() === (playerColor === 'white' ? 'w' : 'b'));
    }
  };

  const makeMove = (fromRow: number, fromCol: number, toRow: number, toCol: number, promotion?: 'q' | 'r' | 'b' | 'n') => {
    const from = toSquareName(fromRow, fromCol);
    const to = toSquareName(toRow, toCol);
    try {
      const move = chessRef.current.move({ from: from as any, to: to as any, ...(promotion ? { promotion } : {}) });
      commitMove(move);
    } catch {
      setSelectedSquare(null);
      setValidMoves([]);
    }
  };

  const choosePromotion = (promotion: 'q' | 'r' | 'b' | 'n') => {
    if (!pendingPromotion) return;
    const [fromRow, fromCol] = fromSquareName(pendingPromotion.from);
    const [toRow, toCol] = fromSquareName(pendingPromotion.to);
    makeMove(fromRow, fromCol, toRow, toCol, promotion);
  };

  const finishGameFromPosition = () => {
    if (chessRef.current.isCheckmate()) {
      endGame(chessRef.current.turn() === 'w' ? 'black' : 'white', 'checkmate');
    } else {
      endGame('draw', 'draw');
    }
  };

  const resign = () => {
    endGame(playerColor === 'white' ? 'black' : 'white', 'resignation');
  };

  const copyPgn = async () => {
    try {
      await navigator.clipboard.writeText(chessRef.current.pgn());
      toast.success('PGN copied to clipboard');
    } catch {
      toast.error('Could not copy PGN on this browser');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gradient-to-br from-purple-950 via-blue-950 to-gray-950 z-50 overflow-auto"
    >
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 5, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
          transition={{ duration: 7, repeat: Infinity }}
        />
      </div>

      {/* Game Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="glass-royal border-purple-500/30 max-w-md max-h-[90vh] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-purple-400" />
              Game Settings
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Choose your side, opponent strength and clock before starting
            </DialogDescription>
          </DialogHeader>
          
          <div className="min-h-0 space-y-6 overflow-y-auto py-4 pr-1">
            <div className="space-y-3">
              <label className="font-medium text-slate-900">Play as</label>
              <Select value={playerColor} onValueChange={(value) => setPlayerColor(value as PlayerColor)}>
                <SelectTrigger className="!bg-white !text-slate-900 border-purple-300"><SelectValue /></SelectTrigger>
                <SelectContent className="!bg-white !text-slate-900 border-purple-200 shadow-xl">
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="white">White</SelectItem>
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="black">Black</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <label className="font-medium text-slate-900">AI Difficulty</label>
              <Select value={difficulty} onValueChange={(value) => setDifficulty(value as Difficulty)}>
                <SelectTrigger className="!bg-white !text-slate-900 border-purple-300"><SelectValue /></SelectTrigger>
                <SelectContent className="!bg-white !text-slate-900 border-purple-200 shadow-xl">
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="beginner">Beginner</SelectItem>
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="easy">Easy</SelectItem>
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="medium">Medium</SelectItem>
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="hard">Hard</SelectItem>
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="expert">Expert</SelectItem>
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="grandmaster">Grandmaster</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <label className="font-medium text-slate-900">Time Control</label>
              <Select value={timeControl.toString()} onValueChange={(v) => setTimeControl(parseInt(v))}>
                <SelectTrigger className="!bg-white !text-slate-900 border-purple-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="!bg-white !text-slate-900 border-purple-200 shadow-xl">
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="300">5 Minutes</SelectItem>
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="600">10 Minutes</SelectItem>
                  <SelectItem className="text-slate-900 focus:bg-purple-100 focus:text-slate-900" value="900">15 Minutes</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-400">
                Both you and the AI will have {formatTime(timeControl)} to complete the game
              </p>
            </div>

            <div className="space-y-3">
              <label className="font-medium text-slate-900">Board color</label>
              <div className="grid grid-cols-5 gap-2">
                {(Object.entries(BOARD_THEMES) as [BoardThemeKey, typeof BOARD_THEMES[BoardThemeKey]][]).map(([key, theme]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAppearance(current => ({ ...current, boardTheme: key }))}
                    aria-label={`${theme.name} board colors`}
                    aria-pressed={appearance.boardTheme === key}
                    className={`rounded-lg border-2 p-1 transition ${appearance.boardTheme === key ? 'border-purple-600 ring-2 ring-purple-300' : 'border-slate-300 hover:border-purple-400'}`}
                  >
                    <span className="grid aspect-square grid-cols-2 overflow-hidden rounded">
                      <span style={{ backgroundColor: theme.light }} /><span style={{ backgroundColor: theme.dark }} />
                      <span style={{ backgroundColor: theme.dark }} /><span style={{ backgroundColor: theme.light }} />
                    </span>
                    <span className="mt-1 block text-[10px] text-slate-800">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-2 font-medium text-slate-900">
                <span>White pieces</span>
                <input type="color" value={appearance.whitePieceColor} onChange={event => setAppearance(current => ({ ...current, whitePieceColor: event.target.value }))} className="h-10 w-full cursor-pointer rounded-md border border-purple-300 bg-white p-1" />
              </label>
              <label className="space-y-2 font-medium text-slate-900">
                <span>Black pieces</span>
                <input type="color" value={appearance.blackPieceColor} onChange={event => setAppearance(current => ({ ...current, blackPieceColor: event.target.value }))} className="h-10 w-full cursor-pointer rounded-md border border-purple-300 bg-white p-1" />
              </label>
            </div>

            <div className={`rounded-lg border p-3 text-sm ${engineStatus === 'ready' ? 'border-green-500/30 bg-green-500/10 text-green-300' : engineStatus === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-blue-500/30 bg-blue-500/10 text-blue-300'}`}>
              {engineStatus === 'ready' ? 'Stockfish engine ready' : engineStatus === 'error' ? 'Stockfish failed to load. Refresh the page to try again.' : 'Loading Stockfish engine…'}
            </div>

            <div className="glass-purple rounded-lg p-4 space-y-2">
              <h4 className="text-purple-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                How to Play
              </h4>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Click a piece to select it</li>
                <li>• Valid moves will be highlighted</li>
                <li>• Click a highlighted square to move</li>
                <li>• Checkmate or run out of time to lose</li>
              </ul>
            </div>

          </div>
          <Button
            onClick={startGame}
            disabled={engineStatus !== 'ready'}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
          >
            <Zap className="w-4 h-4 mr-2" />
            Start Game
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={!!pendingPromotion} onOpenChange={(open) => !open && setPendingPromotion(null)}>
        <DialogContent className="glass-royal border-purple-500/30 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Choose a promotion piece</DialogTitle>
            <DialogDescription className="text-gray-400">Select the piece your pawn will become.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-4 gap-3">
            {(['q', 'r', 'b', 'n'] as const).map((promotion) => {
              const whitePiece = playerColor === 'white';
              const symbol = PIECES[(whitePiece ? promotion.toUpperCase() : promotion) as keyof typeof PIECES];
              return (
                <Button key={promotion} type="button" variant="outline" onClick={() => choosePromotion(promotion)} className="h-16 text-4xl text-slate-900">
                  {symbol}
                </Button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      <div className="relative z-10 container mx-auto px-4 py-6 min-h-screen flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg royal-glow"
            >
              <Cpu className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-3xl text-white">AI Chess Practice</h1>
              <p className="text-purple-300">Stockfish • {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowSettings(true)}
              variant="outline"
              className="glass-purple border-purple-500/50 text-purple-300"
            >
              <Settings className="w-5 h-5" />
            </Button>
            <Button
              onClick={resetGame}
              variant="outline"
              className="glass-purple border-amber-500/50 text-amber-300"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              New Game
            </Button>
            <Button
              onClick={onExit}
              variant="outline"
              className="glass-purple border-red-500/50 text-red-400 hover:bg-red-500/20"
            >
              <X className="w-5 h-5 mr-2" />
              Exit
            </Button>
          </div>
        </div>

        {/* Main Game Area */}
        <div className="flex-1 grid lg:grid-cols-[300px_1fr_300px] gap-6">
          {/* Left Panel - AI Info */}
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="space-y-4"
          >
            <div className="glass-royal rounded-2xl p-6 border border-blue-500/30 royal-glow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                  <Cpu className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white">AI Opponent</h3>
              <p className="text-blue-300 text-sm">{playerColor === 'white' ? 'Black' : 'White'} Pieces</p>
                </div>
              </div>
              
              <div className="glass-purple rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">Time Remaining</span>
                  <Clock className="w-4 h-4 text-blue-400" />
                </div>
                <div className={`text-3xl ${(playerColor === 'white' ? blackTime : whiteTime) < 60 ? 'text-red-400' : 'text-white'}`}>
                  {formatTime(playerColor === 'white' ? blackTime : whiteTime)}
                </div>
              </div>

              <div className="mt-4">
                <h4 className="text-gray-400 text-sm mb-2">Captured Pieces</h4>
                <div className="flex flex-wrap gap-1">
                  {(playerColor === 'white' ? capturedPieces.white : capturedPieces.black).length > 0 ? (
                    (playerColor === 'white' ? capturedPieces.white : capturedPieces.black).map((piece, idx) => (
                      <span key={idx} className="text-2xl opacity-50">
                        {PIECES[piece as keyof typeof PIECES]}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 text-sm">None</span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Center - Chess Board */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex flex-col"
          >
            <div className="relative">
              <div className="glass-royal rounded-2xl p-6 border-4 border-purple-600 royal-glow shadow-2xl">
                {/* Game Over Overlay */}
                <AnimatePresence>
                  {gameOver && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-gradient-to-br from-purple-900/95 to-blue-900/95 backdrop-blur-sm rounded-2xl z-20 flex items-center justify-center"
                    >
                      <div className="text-center">
                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1 }}>
                          {winner === 'draw' ? (
                            <AlertCircle className="w-24 h-24 text-amber-300 mx-auto mb-4" />
                          ) : winner === playerColor ? (
                            <Trophy className="w-24 h-24 text-amber-400 mx-auto mb-4" />
                          ) : (
                            <Crown className="w-24 h-24 text-blue-400 mx-auto mb-4" />
                          )}
                        </motion.div>
                        <h2 className="text-4xl text-white mb-2">
                          {winner === 'draw' ? 'Draw Game' : winner === playerColor ? 'You Win!' : 'AI Wins!'}
                        </h2>
                        <p className="text-purple-300 text-xl mb-6">
                          {gameEndReason === 'checkmate' ? 'Checkmate!' : gameEndReason === 'timeout' ? 'Time expired' : gameEndReason === 'resignation' ? 'You resigned' : 'No winner this time'}
                        </p>
                        <Button
                          onClick={resetGame}
                          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                        >
                          Play Again
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Turn Indicator */}
                <div className="text-center mb-4">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
                    currentTurn === playerColor
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                      : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {currentTurn === playerColor ? (
                      <>
                        <User className="w-4 h-4" />
                        <span>Your Turn</span>
                      </>
                    ) : (
                      <>
                        {isThinking ? <Cpu className="w-4 h-4 animate-pulse" /> : <Clock className="w-4 h-4" />}
                        <span>{isThinking ? 'AI Thinking...' : 'AI to move'}</span>
                      </>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {inCheck && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      role="status"
                      aria-live="assertive"
                      className="mb-3 flex items-center justify-center gap-2 rounded-lg border border-red-400/70 bg-red-950/90 px-4 py-2 font-bold tracking-wider text-red-100 shadow-lg shadow-red-950/40"
                    >
                      <AlertCircle className="h-5 w-5 animate-pulse text-red-300" />
                      {gameEndReason === 'checkmate' ? 'CHECKMATE!' : `${inCheck === playerColor ? 'Your king' : 'AI king'} is in CHECK!`}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Chess Board */}
                <div className="grid grid-cols-8 gap-0 aspect-square max-w-2xl mx-auto bg-gray-900 rounded-xl overflow-hidden shadow-2xl">
                  {board.map((_, displayRowIndex) => {
                    const rowIndex = playerColor === 'white' ? displayRowIndex : 7 - displayRowIndex;
                    return board[rowIndex].map((_, displayColIndex) => {
                      const colIndex = playerColor === 'white' ? displayColIndex : 7 - displayColIndex;
                      const piece = board[rowIndex][colIndex];
                      const isLight = (displayRowIndex + displayColIndex) % 2 === 0;
                      const isSelected = selectedSquare?.[0] === rowIndex && selectedSquare?.[1] === colIndex;
                      const isValidMove = validMoves.some(([r, c]) => r === rowIndex && c === colIndex);
                      const isCheckedKing = inCheck !== null && piece === (inCheck === 'white' ? 'K' : 'k');
                      
                      return (
                        <motion.div
                          key={`${rowIndex}-${colIndex}`}
                          onClick={() => handleSquareClick(rowIndex, colIndex)}
                          whileHover={{ scale: gameStarted && !gameOver && currentTurn === playerColor ? 1.05 : 1 }}
                          whileTap={{ scale: gameStarted && !gameOver && currentTurn === playerColor ? 0.95 : 1 }}
                          className={`
                            relative aspect-square flex items-center justify-center cursor-pointer
                            ${isSelected ? 'ring-4 ring-purple-500 ring-inset z-10' : ''}
                            ${isValidMove ? 'ring-4 ring-green-500/50 ring-inset' : ''}
                            ${isCheckedKing ? 'ring-4 ring-red-500 ring-inset animate-pulse' : ''}
                            transition-all duration-200
                          `}
                          style={{ backgroundColor: isLight ? BOARD_THEMES[appearance.boardTheme].light : BOARD_THEMES[appearance.boardTheme].dark }}
                        >
                          {/* Coordinate Labels */}
                          {displayColIndex === 0 && (
                            <span className={`absolute left-1 top-1 text-xs font-semibold select-none ${isLight ? 'text-amber-950/80' : 'text-amber-50/90'}`}>
                              {8 - rowIndex}
                            </span>
                          )}
                          {displayRowIndex === 7 && (
                            <span className={`absolute right-1 bottom-1 text-xs font-semibold select-none ${isLight ? 'text-amber-950/80' : 'text-amber-50/90'}`}>
                              {String.fromCharCode(97 + colIndex)}
                            </span>
                          )}
                          
                          {/* Valid Move Indicator */}
                          {isValidMove && !board[rowIndex][colIndex] && (
                            <div className="w-3 h-3 bg-green-500 rounded-full opacity-50" />
                          )}
                          
                          {/* Chess Piece */}
                          {piece && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              style={{
                                color: isWhitePiece(piece) ? appearance.whitePieceColor : appearance.blackPieceColor,
                                WebkitTextStroke: `1.25px ${isLight ? '#172033' : '#f8fafc'}`,
                                textShadow: isLight
                                  ? '0 1px 2px rgba(15, 23, 42, 0.7)'
                                  : '0 1px 2px rgba(15, 23, 42, 0.8)',
                              }}
                              className={`
                                text-5xl md:text-6xl select-none z-10
                                ${isWhitePiece(piece) 
                                  ? 'drop-shadow-[0_2px_4px_rgba(255,255,255,0.5)]' 
                                  : 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]'}
                                ${isValidMove ? 'ring-2 ring-green-500 rounded-lg' : ''}
                              `}
                            >
                              {PIECES[piece as keyof typeof PIECES]}
                            </motion.span>
                          )}
                        </motion.div>
                      );
                    });
                  })}
                </div>

                {/* Instructions */}
                <div className="mt-4 text-center text-purple-300 text-sm">
                  {!gameStarted ? 'Configure settings and start the game' :
                   currentTurn === playerColor ? 'Click a piece to select, then click where to move' :
                   isThinking ? 'Stockfish is calculating the best move…' : 'AI to move'}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Panel - Player Info */}
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="space-y-4"
          >
            <div className="glass-royal rounded-2xl p-6 border border-green-500/30 royal-glow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white">You</h3>
                  <p className="text-green-300 text-sm">{playerColor === 'white' ? 'White' : 'Black'} Pieces</p>
                </div>
              </div>
              
              <div className="glass-purple rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">Time Remaining</span>
                  <Clock className="w-4 h-4 text-green-400" />
                </div>
                <div className={`text-3xl ${(playerColor === 'white' ? whiteTime : blackTime) < 60 ? 'text-red-400' : 'text-white'}`}>
                  {formatTime(playerColor === 'white' ? whiteTime : blackTime)}
                </div>
              </div>

              <div className="mt-4">
                <h4 className="text-gray-400 text-sm mb-2">Captured Pieces</h4>
                <div className="flex flex-wrap gap-1">
                  {(playerColor === 'white' ? capturedPieces.black : capturedPieces.white).length > 0 ? (
                    (playerColor === 'white' ? capturedPieces.black : capturedPieces.white).map((piece, idx) => (
                      <span key={idx} className="text-2xl opacity-50">
                        {PIECES[piece as keyof typeof PIECES]}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 text-sm">None</span>
                  )}
                </div>
              </div>

              {gameStarted && !gameOver && (
                <Button
                  onClick={resign}
                  variant="outline"
                  className="w-full mt-4 border-red-500/50 text-red-400 hover:bg-red-500/20"
                >
                  <Flag className="w-4 h-4 mr-2" />
                  Resign
                </Button>
              )}
            </div>

            <div className="glass-royal rounded-2xl p-6 border border-purple-500/30">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-white flex items-center gap-2">
                  <span>Move History</span>
                  <span className="text-sm text-purple-400">({moveHistory.length})</span>
                </h3>
                <Button type="button" size="sm" variant="outline" onClick={copyPgn} disabled={moveHistory.length === 0} className="border-purple-500/30 text-purple-200">
                  <Copy className="mr-1 h-4 w-4" /> PGN
                </Button>
              </div>
              <div className="space-y-1 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                {moveHistory.length === 0 ? (
                  <p className="text-gray-500 text-sm">No moves yet</p>
                ) : (
                  moveHistory.map((move, idx) => (
                    <div 
                      key={idx} 
                      className={`text-sm px-2 py-1 rounded ${
                        idx % 2 === 0 ? 'bg-white/5 text-white' : 'bg-purple-500/10 text-purple-300'
                      }`}
                    >
                      {move}
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(139, 92, 246, 0.1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(139, 92, 246, 0.5);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(139, 92, 246, 0.7);
        }
      `}</style>
    </motion.div>
  );
}
