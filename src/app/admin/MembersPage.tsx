import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useData, CommitteeMember } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '../components/ui/dialog';
import { Card, CardContent } from '../components/ui/card';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import LivePreview from '../components/LivePreview';

export default function MembersPage() {
  const { committeeMembers, addCommitteeMember, updateCommitteeMember, deleteCommitteeMember, uploadFileToBucket } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<CommitteeMember | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    photo_url: '',
    bio: '',
    email: '',
    rating: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const filteredMembers = committeeMembers.filter((member) =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let photoUrl = formData.photo_url;
      if (photoFile) {
        if (!photoFile.type.startsWith('image/')) {
          toast.error('Please select an image file');
          return;
        }
        if (photoFile.size > 5 * 1024 * 1024) {
          toast.error('Photo must be smaller than 5 MB');
          return;
        }
        const safeName = photoFile.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
        // Supabase Storage object keys must stay ASCII-safe; the member name remains in the form/database.
        const memberFolder = editingMember?.id || crypto.randomUUID();
        const upload = await uploadFileToBucket('images', photoFile, `committee/${memberFolder}/${Date.now()}-${safeName}`);
        if (!upload?.publicUrl) {
          toast.error('Photo upload failed');
          return;
        }
        photoUrl = `${upload.publicUrl}?v=${Date.now()}`;
      }
      const { rating, ...memberFields } = formData;
      const memberData = {
        ...memberFields,
        ...(rating === '' ? {} : { rating: Number(rating) }),
        photo_url: photoUrl,
      };
      if (editingMember) {
        const updated = await updateCommitteeMember(editingMember.id, memberData);
        if (!updated) {
          toast.error('Member update failed. Check Supabase permissions and try again.');
          return;
        }
        toast.success('Member updated successfully');
        setEditingMember(null);
      } else {
        const saved = await addCommitteeMember(memberData);
        if (!saved) {
          toast.error('Member could not be saved');
          return;
        }
        toast.success('Member added successfully');
        setIsAddOpen(false);
      }
      setPhotoFile(null);
      setFormData({ name: '', title: '', photo_url: '', bio: '', email: '', rating: '' });
    } catch (error) {
      console.error('Member save failed:', error);
      toast.error(error instanceof Error ? error.message : 'Photo upload failed. Check the Supabase storage policies.');
    }
  };

  const handleEdit = (member: CommitteeMember) => {
    setEditingMember(member);
    setPhotoFile(null);
    setFormData({
      name: member.name,
      title: member.title,
      photo_url: member.photo_url || '',
      bio: member.bio || '',
      email: member.email || '',
      rating: member.rating == null ? '' : String(member.rating),
    });
  };

  const handleDelete = (id: string) => {
    deleteCommitteeMember(id);
    toast.success('Member deleted successfully');
    setDeletingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Live Preview Notice */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-purple rounded-lg p-4 border border-purple-500/30"
      >
        <p className="text-purple-300 text-sm flex items-center gap-2">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Changes made here will instantly reflect on the public website
        </p>
      </motion.div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl text-white mb-2">Committee Members</h2>
          <p className="text-gray-400">Manage federation committee members</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 royal-glow">
              <Plus className="w-5 h-5 mr-2" />
              Add New Member
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-royal bg-white text-slate-900 border-purple-500/30 max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-slate-900">Add New Committee Member</DialogTitle>
              <DialogDescription className="text-slate-600">
                Add a new member to the committee. All fields are required unless marked optional.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-700">Name (Bangla/English)</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="মোঃ আরিফ আখতার"
                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                    required
                  />
                </div>
                <div>
                  <Label className="text-slate-700">Role/Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="সভাপতি"
                    className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                    required
                  />
                </div>
              </div>
              <div>
                <Label className="text-slate-700">Photo from this PC (optional)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="bg-white border-purple-500/30 text-slate-900"
                />
                {photoFile && <p className="mt-1 text-xs text-purple-200">Selected: {photoFile.name}</p>}
                <Label className="mt-3 block text-slate-700">Or paste a public photo URL</Label>
                <Input
                  value={formData.photo_url}
                  onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                  placeholder="https://.../storage/v1/object/public/images/..."
                  className="mt-1 bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                />
              </div>
              <div>
                <Label className="text-slate-700">Chess Rating (optional)</Label>
                <Input type="number" min="0" max="4000" step="1" value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: e.target.value })} placeholder="e.g. 1864" className="bg-white border-purple-500/30 text-slate-900" />
              </div>
              <div>
                <Label className="text-slate-700">Bio (optional)</Label>
                <Input
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Brief biography"
                  className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                />
              </div>
              <div>
                <Label className="text-slate-700">Contact (optional)</Label>
                <Input
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Phone or email"
                  className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="glass-purple border-purple-500/30 text-gray-300">
                  Cancel
                </Button>
                <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                  Save Member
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
              placeholder="Search members..."
              className="pl-10 bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMembers.map((member, index) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="glass-royal border-purple-500/30 hover:border-purple-500/50 gel-transition royal-glow overflow-hidden group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-2xl royal-glow overflow-hidden">
                    {member.photo_url ? (
                      <img src={member.photo_url} alt={member.name} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                    ) : member.name.charAt(0)}
                  </div>
                  <div className="flex gap-2">
                    <Dialog open={editingMember?.id === member.id} onOpenChange={(open) => !open && setEditingMember(null)}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(member)}
                        className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                        aria-label={`Edit ${member.name}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <DialogContent className="glass-royal bg-white text-slate-900 border-purple-500/30 max-w-2xl">
                        <DialogHeader>
                          <DialogTitle className="text-slate-900">Edit Committee Member</DialogTitle>
                          <DialogDescription className="text-slate-600">
                            Update member information.
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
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
                              <Label className="text-slate-700">Role</Label>
                              <Input
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <Label className="text-slate-700">Replace photo from this PC</Label>
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                              className="bg-white border-purple-500/30 text-slate-900"
                            />
                            {photoFile && <p className="mt-1 text-xs text-purple-200">Selected: {photoFile.name}</p>}
                            <Label className="mt-3 block text-slate-700">Or paste a public photo URL</Label>
                            <Input
                              value={formData.photo_url}
                              onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                              placeholder="https://.../storage/v1/object/public/images/..."
                              className="mt-1 bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                            />
                          </div>
                          <div>
                            <Label className="text-slate-700">Chess Rating (optional)</Label>
                            <Input type="number" min="0" max="4000" step="1" value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: e.target.value })} placeholder="e.g. 1864" className="bg-white border-purple-500/30 text-slate-900" />
                          </div>
                          <div>
                            <Label className="text-slate-700">Bio</Label>
                            <Input
                              value={formData.bio}
                              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                              className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                            />
                          </div>
                          <div>
                            <Label className="text-slate-700">Contact</Label>
                            <Input
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              className="bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
                            />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <Button type="button" variant="outline" onClick={() => setEditingMember(null)} className="glass-purple border-purple-500/30 text-gray-300">
                              Cancel
                            </Button>
                            <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600">
                              Update Member
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeletingId(member.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <h3 className="font-semibold text-slate-900 mb-1">{member.name}</h3>
                <p className="text-purple-700 text-sm mb-2">{member.title}</p>
                {member.bio && <p className="text-slate-700 text-sm">{member.bio}</p>}
                {member.email && <p className="text-slate-600 text-xs mt-2">{member.email}</p>}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent className="glass-royal border-purple-500/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This action cannot be undone. This will permanently delete this committee member.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="glass-purple border-purple-500/30 text-gray-300">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingId && handleDelete(deletingId)}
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
