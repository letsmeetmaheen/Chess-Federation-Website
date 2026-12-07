import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Crown, Lightbulb, RotateCcw, X } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';

type Square = [number, number];
type Piece = 'K' | 'R' | 'P' | 'k' | '';

interface EndgamePosition {
  id: string;
  title: string;
  objective: string;
  hint: string;
  solution: string;
  board: Piece[][];
}

const POSITIONS: EndgamePosition[] = [
  {
    id: 'promotion',
    title: 'Pawn Promotion',
    objective: 'Advance the passed pawn and promote it to a queen.',
    hint: 'The pawn is ready to move. Push it to the eighth rank.',
    solution: 'e7-e8',
    board: [
      ['k', '', '', '', '', '', '', ''],
      ['', '', '', '', 'P', '', '', ''],
      ['', '', '', '', 'K', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
    ],
  },
  {
    id: 'opposition',
    title: 'King Opposition',
    objective: 'Take the key square and keep the opposition.',
    hint: 'Move your king directly in front of the enemy king.',
    solution: 'e5-e6',
    board: [
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', 'k', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', 'K', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
    ],
  },
  {
    id: 'rook-mate',
    title: 'Rook Checkmate',
    objective: 'Use the rook to cut off the king and give check.',
    hint: 'Put the rook on the eighth rank to seal the king in.',
    solution: 'a1-a8',
    board: [
      ['', '', '', '', '', '', '', 'k'],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', 'K', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['R', '', '', '', '', '', '', ''],
    ],
  },
];

const PIECES: Record<Piece, string> = { K: '♔', R: '♖', P: '♙', k: '♚', '': '' };

interface EndgameTrainingProps {
  onExit: () => void;
}

const copyBoard = (position: EndgamePosition) => position.board.map(row => [...row]);

export default function EndgameTraining({ onExit }: EndgameTrainingProps) {
  const [position, setPosition] = useState(POSITIONS[0]);
  const [board, setBoard] = useState<Piece[][]>(copyBoard(POSITIONS[0]));
  const [selected, setSelected] = useState<Square | null>(null);
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setBoard(copyBoard(position));
    setSelected(null);
    setSolved(false);
    setShowHint(false);
  }, [position]);

  const reset = () => {
    setBoard(copyBoard(position));
    setSelected(null);
    setSolved(false);
    setShowHint(false);
  };

  const squareName = (row: number, col: number) => `${String.fromCharCode(97 + col)}${8 - row}`;

  const handleSquareClick = (row: number, col: number) => {
    if (solved) return;
    const piece = board[row][col];
    if (!selected) {
      if (piece && piece === piece.toUpperCase()) setSelected([row, col]);
      return;
    }

    const from = selected;
    const fromPiece = board[from[0]][from[1]];
    setSelected(null);
    if (!fromPiece || (row === from[0] && col === from[1])) return;

    const move = `${squareName(from[0], from[1])}-${squareName(row, col)}`;
    if (move !== position.solution) {
      toast.error('Try another endgame move', { description: 'Use the position, not speed, to find the winning idea.' });
      return;
    }

    const nextBoard = board.map(boardRow => [...boardRow]);
    nextBoard[row][col] = fromPiece === 'P' && row === 0 ? 'Q' : fromPiece;
    nextBoard[from[0]][from[1]] = '';
    setBoard(nextBoard);
    setSolved(true);
    toast.success('Excellent endgame move!', { description: 'You found the key idea.' });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 overflow-auto bg-gradient-to-br from-purple-950 via-blue-950 to-gray-950">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6">
        <header className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm text-amber-300"><Crown className="h-4 w-4" /> Chess Practice Zone</p>
            <h1 className="text-3xl font-semibold text-white md:text-4xl">Endgame Training</h1>
          </div>
          <Button variant="outline" onClick={onExit} className="border-red-500/50 text-red-300 hover:bg-red-500/20"><X className="mr-2 h-4 w-4" /> Exit</Button>
        </header>

        <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="rounded-2xl border-4 border-purple-600 bg-black/20 p-4 shadow-2xl md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-2xl text-white">{position.title}</h2><p className="text-purple-200">{position.objective}</p></div>
              {solved && <span className="rounded-full bg-green-500/20 px-3 py-1 text-sm text-green-300">Position solved</span>}
            </div>
            <div className="mx-auto grid aspect-square max-w-2xl grid-cols-8 overflow-hidden rounded-xl">
              {board.map((row, rowIndex) => row.map((piece, colIndex) => {
                const isLight = (rowIndex + colIndex) % 2 === 0;
                const isSelected = selected?.[0] === rowIndex && selected?.[1] === colIndex;
                return <button type="button" key={`${rowIndex}-${colIndex}`} onClick={() => handleSquareClick(rowIndex, colIndex)} className={`relative flex aspect-square items-center justify-center ${isLight ? 'bg-amber-100' : 'bg-amber-800'} ${isSelected ? 'ring-4 ring-purple-500 ring-inset' : ''}`} aria-label={`${squareName(rowIndex, colIndex)} ${piece || 'empty'}`}><span className={`absolute left-1 top-1 text-[10px] font-bold ${isLight ? 'text-amber-950/80' : 'text-amber-50/90'}`}>{colIndex === 0 ? 8 - rowIndex : ''}</span><span className="text-4xl drop-shadow-md md:text-6xl">{PIECES[piece]}</span><span className={`absolute bottom-1 right-1 text-[10px] font-bold ${isLight ? 'text-amber-950/80' : 'text-amber-50/90'}`}>{rowIndex === 7 ? String.fromCharCode(97 + colIndex) : ''}</span></button>;
              }))}
            </div>
            <p className="mt-4 text-center text-sm text-purple-200">Select a white piece, then choose its destination square.</p>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-purple-500/30 bg-white/10 p-5">
              <h2 className="mb-3 flex items-center gap-2 text-xl text-white"><BookOpen className="h-5 w-5 text-amber-300" /> Choose a lesson</h2>
              <div className="space-y-2">{POSITIONS.map(item => <button type="button" key={item.id} onClick={() => setPosition(item)} className={`w-full rounded-lg border p-3 text-left ${item.id === position.id ? 'border-amber-400 bg-amber-400/15 text-white' : 'border-white/10 text-purple-100 hover:bg-white/10'}`}><span className="block font-medium">{item.title}</span><span className="text-xs text-purple-100/90">{item.objective}</span></button>)}</div>
            </div>
            <div className="rounded-2xl border border-blue-500/30 bg-white/10 p-5">
              <Button variant="outline" className="w-full border-amber-400/50 text-amber-200 hover:bg-amber-400/10" onClick={() => setShowHint(value => !value)}><Lightbulb className="mr-2 h-4 w-4" /> {showHint ? 'Hide Hint' : 'Show Hint'}</Button>
              {showHint && <p className="mt-3 text-sm text-amber-100">{position.hint}</p>}
              <Button variant="outline" className="mt-3 w-full border-purple-400/50 text-purple-100 hover:bg-purple-400/10" onClick={reset}><RotateCcw className="mr-2 h-4 w-4" /> Reset Position</Button>
            </div>
          </aside>
        </div>
      </div>
    </motion.div>
  );
}
