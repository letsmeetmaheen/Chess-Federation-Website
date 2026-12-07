import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Link2, Plus, Save, Trash2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '../components/ui/dialog';
import { Card, CardContent } from '../components/ui/card';
import { toast } from 'sonner';

export default function PuzzlesPage() {
  const { puzzles, addPuzzle, deletePuzzle, settings, updateSettings } = useData();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [liveTournamentLink, setLiveTournamentLink] = useState(settings.live_tournament_link || '');
  const [savingLiveLink, setSavingLiveLink] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    fen: '',
    answerLink: '',
  });

  const safePuzzles = Array.isArray(puzzles) ? puzzles : [];

  useEffect(() => {
    setLiveTournamentLink(settings.live_tournament_link || '');
  }, [settings.live_tournament_link]);

  const saveLiveTournamentLink = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingLiveLink(true);
    const saved = await updateSettings({ live_tournament_link: liveTournamentLink.trim() });
    if (saved) toast.success('Live tournament link saved.');
    else toast.error('Could not save the link. Run the live tournament settings migration in Supabase.');
    setSavingLiveLink(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addPuzzle({
      title: formData.title,
      difficulty: formData.difficulty,
      fen: formData.fen,
      answerLink: formData.answerLink,
    });
    toast.success('Puzzle added');
    setIsAddOpen(false);
    setFormData({ title: '', difficulty: 'medium', fen: '', answerLink: '' });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'hard': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl text-white mb-2">Practice Puzzles</h2>
          <p className="text-gray-400">Manage chess puzzles and training</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 royal-glow">
              <Plus className="w-5 h-5 mr-2" />
              Add Puzzle
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-royal border-purple-500/30">
            <DialogHeader>
              <DialogTitle className="text-white">Add Puzzle</DialogTitle>
              <DialogDescription className="text-gray-400">
                Add a new chess puzzle for practice.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-gray-300">Puzzle Title</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="bg-white/5 border-purple-500/30 text-white"
                  required
                />
              </div>
              <div>
                <Label className="text-gray-300">Difficulty</Label>
                <Select value={formData.difficulty} onValueChange={(value: any) => setFormData({ ...formData, difficulty: value })}>
                  <SelectTrigger className="bg-white/5 border-purple-500/30 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="glass-royal border-purple-500/30">
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-gray-300">FEN Notation (optional)</Label>
                <Input
                  value={formData.fen}
                  onChange={(e) => setFormData({ ...formData, fen: e.target.value })}
                  placeholder="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR"
                  className="bg-white/5 border-purple-500/30 text-white"
                />
              </div>
              <div>
                <Label className="text-gray-300">Answer Link (optional)</Label>
                <Input
                  value={formData.answerLink}
                  onChange={(e) => setFormData({ ...formData, answerLink: e.target.value })}
                  placeholder="https://..."
                  className="bg-white/5 border-purple-500/30 text-white"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="glass-purple border-purple-500/30 text-gray-300">
                  Cancel
                </Button>
                <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600">
                  Add Puzzle
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="glass-royal border-purple-500/30">
        <CardContent className="p-5 sm:p-6">
          <form onSubmit={saveLiveTournamentLink} className="space-y-4">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-semibold text-white"><Link2 className="h-5 w-5 text-purple-300" />Live Association of Chess Players, Dinajpur, Bangladesh Tournament</h3>
              <p className="mt-1 text-sm text-gray-400">Add or update the live tournament URL shown under AI Practice on the public website.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                type="url"
                value={liveTournamentLink}
                onChange={event => setLiveTournamentLink(event.target.value)}
                placeholder="https://example.com/live-tournament"
                aria-label="Live tournament URL"
                autoComplete="url"
                spellCheck={false}
                className="border-purple-300/50 !bg-[#10091f] !text-emerald-100 caret-emerald-300 placeholder:!text-slate-400 selection:bg-emerald-400/30 focus-visible:!border-emerald-300 focus-visible:!ring-emerald-400/30"
              />
              <Button type="submit" disabled={savingLiveLink} className="shrink-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                <Save className="mr-2 h-4 w-4" />{savingLiveLink ? 'Saving…' : 'Save link'}
              </Button>
            </div>
            {liveTournamentLink.trim() && (
              <div className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 py-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-300">Link preview</p>
                <p className="break-all text-sm font-medium text-emerald-100">{liveTournamentLink.trim()}</p>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {safePuzzles.length === 0 ? (
          <div className="rounded-lg border border-dashed border-purple-500/30 p-8 text-center text-gray-400">
            No puzzles yet. Add your first chess training puzzle.
          </div>
        ) : safePuzzles.map((puzzle, index) => (
          <motion.div
            key={puzzle.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="glass-royal border-purple-500/30 hover:border-purple-500/50 gel-transition">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-white">{puzzle.title}</h3>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => { await deletePuzzle(puzzle.id); toast.success('Deleted'); }}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className={`inline-block px-3 py-1 rounded-full text-sm ${getDifficultyColor(puzzle.difficulty)}`}>
                  {puzzle.difficulty}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
