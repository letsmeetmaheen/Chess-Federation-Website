import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';

export default function GalleryPage() {
  const { galleryItems, addGalleryItem, updateGalleryItem, deleteGalleryItem, uploadFileToBucket } = useData();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    url: '',
    title: '',
    caption: '',
    tag: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file. Videos are not supported yet.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setFormData(prev => ({
      ...prev,
      url: objectUrl,
      title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
      tag: prev.tag || 'Local Upload',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.url) {
      toast.error('Please choose an image from your device first.');
      return;
    }

    if (!selectedFile || !selectedFile.type.startsWith('image/')) {
      toast.error('Please choose an image file from your device first.');
      return;
    }
    setIsSubmitting(true);
    try {
      const upload = await uploadFileToBucket('images', selectedFile, `gallery/${crypto.randomUUID()}-${selectedFile.name.replace(/\s+/g, '-')}`);
      if (!upload) {
        toast.error('Media upload failed. Please try again.');
        return;
      }
      const saved = await addGalleryItem({
        url: upload.publicUrl,
        storage_path: upload.path,
        title: formData.title || 'Local upload',
        caption: formData.caption,
        tag: formData.tag || 'Local Upload',
        visible: true,
      });

      if (!saved) {
        toast.error('Media could not be saved. Please try again.');
        return;
      }
      toast.success('Media added successfully');
      setIsAddOpen(false);
      setFormData({ url: '', title: '', caption: '', tag: '' });
      setSelectedFile(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Media upload failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const galleryInputClass = 'border-purple-500/40 bg-[#111827] !text-white caret-white placeholder:text-gray-500';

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
          Only visible items will appear in the public gallery
        </p>
      </motion.div>

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl text-white mb-2">Gallery & Media</h2>
          <p className="text-gray-400">Manage gallery images and videos</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 royal-glow">
              <Plus className="w-5 h-5 mr-2" />
              Add Media
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-royal border-purple-500/30">
            <DialogHeader>
              <DialogTitle className="text-white">Add Media</DialogTitle>
              <DialogDescription className="text-gray-400">
                Upload images or videos to the gallery.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-gray-300">Choose image from this PC / device</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className={`${galleryInputClass} file:mr-4 file:rounded-md file:border-0 file:bg-purple-600 file:px-3 file:py-2 file:text-white`}
                />
                {formData.url && (
                  <img src={formData.url} alt="Image preview" className="mt-3 h-28 w-full rounded-md object-cover border border-purple-500/30" />
                )}
              </div>
              <div>
                <Label className="text-gray-300">Title</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={galleryInputClass}
                  required
                />
              </div>
              <div>
                <Label className="text-gray-300">Caption (optional)</Label>
                <Input
                  value={formData.caption}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  className={galleryInputClass}
                />
              </div>
              <div>
                <Label className="text-gray-300">Tag</Label>
                <Input
                  value={formData.tag}
                  onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                  placeholder="Event / History / Press"
                  className={galleryInputClass}
                  required
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="glass-purple border-purple-500/30 text-gray-300">
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-purple-600 to-blue-600">
                  {isSubmitting ? 'Uploading...' : 'Add Media'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {galleryItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="relative group glass-royal rounded-lg overflow-hidden border border-purple-500/30 hover:border-purple-500/50 gel-transition"
          >
            <img src={item.url} alt={item.title} className="w-full h-48 object-cover" />
            <div className="p-3">
              <h4 className="text-white text-sm mb-1">{item.title}</h4>
              <p className="text-gray-400 text-xs">{item.tag}</p>
            </div>
            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => updateGalleryItem(item.id, { visible: !item.visible })}
                className="bg-black/50 hover:bg-black/70"
              >
                {item.visible ? <Eye className="w-4 h-4 text-white" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => { deleteGalleryItem(item.id); toast.success('Media deleted'); }}
                className="bg-black/50 hover:bg-red-600"
              >
                <Trash2 className="w-4 h-4 text-white" />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
