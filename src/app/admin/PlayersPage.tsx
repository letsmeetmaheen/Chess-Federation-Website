import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Edit, Trash2, Search, TrendingUp, TrendingDown, Minus, GripVertical } from 'lucide-react';
import { useData, Player, CommitteeMember } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '../components/ui/dialog';
import { Card, CardContent } from '../components/ui/card';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';

export default function PlayersPage() {
  const { players, committeeMembers, addPlayer, updatePlayer, updateCommitteeMember, deletePlayer, deleteCommitteeMember, uploadFileToBucket } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [editingCommitteeMember, setEditingCommitteeMember] = useState<CommitteeMember | null>(null);
  const [committeeRating, setCommitteeRating] = useState('');
  const [deletingRanking, setDeletingRanking] = useState<{ id: string; source: 'player' | 'committee' } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    rating: 0,
    category: '',
    trend: 'stable' as 'up' | 'down' | 'stable',
    photo_url: '',
    fide_id: '',
    club: '',
    bio: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const leadershipRatings = [1864, 1792, 1831, 1748, 1815, 1776, 1882, 1729, 1803, 1757, 1694, 1788, 1712, 1841, 1679, 1763, 1736];
  const rankingRows = [
    ...players.map((player) => ({ ...player, category: player.category || 'Open', trend: player.trend || 'stable' as const, source: 'player' as const, sortRank: player.rank, playerRecord: player })),
    ...committeeMembers.map((member, index) => ({
      id: member.id,
      rank: 0,
      name: member.name,
      rating: member.rating ?? leadershipRatings[index] ?? 1000,
      category: member.title,
      trend: 'stable' as const,
      photo_url: member.photo_url,
      source: 'committee' as const,
      sortRank: players.length + index + 1,
      committeeMember: member,
    })),
  ].sort((a, b) => b.rating - a.rating || a.sortRank - b.sortRank)
    .map((player, index) => ({ ...player, rank: index + 1 }));

  const filteredPlayers = rankingRows.filter((player) =>
    player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let photoUrl = formData.photo_url;
    if (photoFile) {
      const upload = await uploadFileToBucket('images', photoFile, `players/${crypto.randomUUID()}-${photoFile.name.replace(/\s+/g, '-')}`);
      if (!upload) {
        toast.error('Photo upload failed');
        return;
      }
      photoUrl = `${upload.publicUrl}?v=${Date.now()}`;
    }
    const playerData = {
      ...formData,
      photo_url: photoUrl,
      rank: editingPlayer ? editingPlayer.rank : players.length + 1,
    };
    
    if (editingPlayer) {
      await updatePlayer(editingPlayer.id, playerData);
      toast.success('Player updated successfully');
      setEditingPlayer(null);
    } else {
      const saved = await addPlayer(playerData);
      if (!saved) {
        toast.error('Player could not be saved');
        return;
      }
      toast.success('Player added successfully');
      setIsAddOpen(false);
    }
    setPhotoFile(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      rating: 0,
      category: '',
      trend: 'stable',
      photo_url: '',
      fide_id: '',
      club: '',
      bio: '',
    });
  };

  const handleEdit = (player: Player) => {
    setEditingPlayer(player);
    setFormData({
      name: player.name,
      rating: player.rating,
      category: player.category,
      trend: player.trend,
      photo_url: player.photo_url || '',
      fide_id: player.fide_id || '',
      club: player.club || '',
      bio: player.bio || '',
    });
  };

  const handleDeleteRanking = async () => {
    if (!deletingRanking) return;
    if (deletingRanking.source === 'committee') {
      await deleteCommitteeMember(deletingRanking.id);
      toast.success('Committee member deleted successfully');
    } else {
      await deletePlayer(deletingRanking.id);
      toast.success('Player deleted successfully');
    }
    setDeletingRanking(null);
  };

  const handleCommitteeRatingSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCommitteeMember) return;

    const saved = await updateCommitteeMember(editingCommitteeMember.id, {
      rating: committeeRating === '' ? null : Number(committeeRating),
    });
    if (!saved) {
      toast.error('Could not save rating. Run committee_rating_migration.sql in Supabase first.');
      return;
    }

    toast.success('Committee rating updated');
    setEditingCommitteeMember(null);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      default:
        return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl text-white mb-2">Player Rankings</h2>
          <p className="text-gray-400">Manage players and committee ratings shown in public rankings</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 royal-glow">
              <Plus className="w-5 h-5 mr-2" />
              Add New Player
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-royal border-purple-500/30 bg-white text-slate-900 max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-slate-900">Add New Player</DialogTitle>
              <DialogDescription className="text-slate-600">
                Add a new player to the rankings.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-700">Player Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Rakibul Islam"
                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                    required
                  />
                </div>
                <div>
                  <Label className="text-slate-700">Rating</Label>
                  <Input
                    type="number"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) || 0 })}
                    placeholder="2145"
                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                    required
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-700">Category</Label>
                  <Input
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Open / Women / Junior"
                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                    required
                  />
                </div>
                <div>
                  <Label className="text-slate-700">Trend</Label>
                  <Select value={formData.trend} onValueChange={(value: any) => setFormData({ ...formData, trend: value })}>
                    <SelectTrigger className="bg-white border-purple-500/30 text-slate-900">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-purple-500/30 bg-white text-slate-900">
                      <SelectItem value="up">Rising ↑</SelectItem>
                      <SelectItem value="stable">Stable →</SelectItem>
                      <SelectItem value="down">Falling ↓</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-slate-700">Photo from this PC</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="bg-white border-purple-500/30 text-slate-900 file:text-slate-900"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-700">FIDE ID (optional)</Label>
                  <Input
                    value={formData.fide_id}
                    onChange={(e) => setFormData({ ...formData, fide_id: e.target.value })}
                    placeholder="123456"
                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <Label className="text-slate-700">Club (optional)</Label>
                  <Input
                    value={formData.club}
                    onChange={(e) => setFormData({ ...formData, club: e.target.value })}
                    placeholder="Dinajpur Chess Club"
                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                  />
                </div>
              </div>
              <div>
                <Label className="text-slate-700">Bio (optional)</Label>
                <Input
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Player biography"
                  className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => { setIsAddOpen(false); resetForm(); }} className="glass-purple border-purple-500/30 text-gray-300">
                  Cancel
                </Button>
                <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600">
                  Save Player
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card className="glass-royal border-purple-500/30">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search players and committee members..."
                className="pl-10 bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Players Table */}
      <Card className="glass-royal border-purple-500/30 royal-glow overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-purple-500/30 hover:bg-purple-500/5">
                  <TableHead className="text-slate-700">Rank</TableHead>
                  <TableHead className="text-slate-700">Player</TableHead>
                  <TableHead className="text-slate-700">Rating</TableHead>
                  <TableHead className="text-slate-700">Category</TableHead>
                  <TableHead className="text-slate-700">Trend</TableHead>
                  <TableHead className="text-slate-700">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPlayers.map((player, index) => (
                  <motion.tr
                    key={player.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`border-purple-500/20 hover:bg-purple-500/10 gel-transition ${
                      player.rank <= 3 ? 'bg-gradient-to-r from-purple-500/10 to-transparent' : ''
                    }`}
                  >
                    <TableCell className="bg-white text-slate-900">
                      <div className="flex items-center gap-2">
                        <GripVertical className="w-4 h-4 text-gray-500 cursor-move" />
                        {player.rank <= 3 ? (
                          <span className="text-2xl">
                            {player.rank === 1 ? '🥇' : player.rank === 2 ? '🥈' : '🥉'}
                          </span>
                        ) : (
                          <span className="text-lg">{player.rank}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="bg-white">
                      <div className="flex items-center gap-3">
                        {player.photo_url && <img
                          src={player.photo_url}
                          alt={player.name}
                          className="w-10 h-10 rounded-full border-2 border-purple-500 object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                            event.currentTarget.nextElementSibling?.classList.remove('hidden');
                            event.currentTarget.nextElementSibling?.classList.add('flex');
                          }}
                        />}
                        <span className={`${player.photo_url ? 'hidden' : 'flex'} w-10 h-10 rounded-full border-2 border-purple-500 bg-purple-100 items-center justify-center text-sm font-semibold text-purple-800`}>
                          {player.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <span className="font-semibold text-slate-900">{player.name || 'Unknown Player'}</span>
                          <span className="ml-2 rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-800">
                            {player.source === 'committee' ? 'Committee' : 'Player'}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="bg-white text-purple-700">{player.rating}</TableCell>
                    <TableCell className="bg-white text-slate-700">{player.category}</TableCell>
                    <TableCell className="bg-white">{getTrendIcon(player.trend)}</TableCell>
                    <TableCell className="bg-white">
                      <div className="flex gap-2">
                        {player.source === 'player' ? <>
                        <Dialog open={editingPlayer?.id === player.id} onOpenChange={(open) => !open && setEditingPlayer(null)}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(player.playerRecord)}
                              className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="glass-royal border-purple-500/30 bg-white text-slate-900 max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="text-slate-900">Edit Player</DialogTitle>
                              <DialogDescription className="text-slate-600">
                                Update player information.
                              </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                              {/* Same form as add */}
                              <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                  <Label className="text-slate-700">Name</Label>
                                  <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                                    required
                                  />
                                </div>
                                <div>
                                  <Label className="text-slate-700">Rating</Label>
                                  <Input
                                    type="number"
                                    value={formData.rating}
                                    onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) || 0 })}
                                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                                    required
                                  />
                                </div>
                              </div>
                              <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                  <Label className="text-slate-700">Category</Label>
                                  <Input
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                                    required
                                  />
                                </div>
                                <div>
                                  <Label className="text-slate-700">Trend</Label>
                                  <Select value={formData.trend} onValueChange={(value: any) => setFormData({ ...formData, trend: value })}>
                                    <SelectTrigger className="bg-white border-purple-500/30 text-slate-900">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-purple-500/30 bg-white text-slate-900">
                                      <SelectItem value="up">Rising ↑</SelectItem>
                                      <SelectItem value="stable">Stable →</SelectItem>
                                      <SelectItem value="down">Falling ↓</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div>
                                <Label className="text-slate-700">Replace photo from this PC</Label>
                                <Input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                                  className="bg-white border-purple-500/30 text-slate-900 file:text-slate-900"
                                />
                              </div>
                              <div className="flex gap-2 justify-end">
                                <Button type="button" variant="outline" onClick={() => setEditingPlayer(null)} className="glass-purple border-purple-500/30 text-gray-300">
                                  Cancel
                                </Button>
                                <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600">
                                  Update Player
                                </Button>
                              </div>
                            </form>
                          </DialogContent>
                        </Dialog>
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeletingRanking({ id: player.id, source: 'player' })}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        </> : (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              title="Edit committee rating"
                              aria-label={`Edit rating for ${player.name}`}
                              onClick={() => {
                                setEditingCommitteeMember(player.committeeMember);
                                setCommitteeRating(String(player.committeeMember.rating ?? player.rating));
                              }}
                              className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              title="Delete committee member"
                              aria-label={`Delete committee member ${player.name}`}
                              onClick={() => setDeletingRanking({ id: player.id, source: 'committee' })}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!editingCommitteeMember} onOpenChange={(open) => !open && setEditingCommitteeMember(null)}>
        <DialogContent className="glass-royal border-purple-500/30 bg-white text-slate-900 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Edit committee rating</DialogTitle>
            <DialogDescription className="text-slate-600">
              {editingCommitteeMember?.name} — update the rating shown in public rankings.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCommitteeRatingSave} className="space-y-4">
            <div>
              <Label className="text-slate-700">Rating</Label>
              <Input
                type="number"
                min="0"
                max="4000"
                step="1"
                value={committeeRating}
                onChange={(e) => setCommitteeRating(e.target.value)}
                className="bg-white border-purple-500/30 text-slate-900"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingCommitteeMember(null)} className="border-purple-500/30 text-slate-700">
                Cancel
              </Button>
              <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600">
                Save Rating
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingRanking} onOpenChange={() => setDeletingRanking(null)}>
        <AlertDialogContent className="glass-royal border-purple-500/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete this ranking entry?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              {deletingRanking?.source === 'committee'
                ? 'This permanently removes the committee member from Rankings and the homepage Committee section.'
                : 'This permanently removes the player from rankings.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="glass-purple border-purple-500/30 text-gray-300">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void handleDeleteRanking()}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
