import { useEffect, useState } from 'react';
import { Award, Edit, ImagePlus, Plus, Save, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { HallOfFameEntry, useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';

type FormValues = { name: string; title: string; year: string; description: string; photo_url: string };
const emptyForm = (): FormValues => ({ name: '', title: '', year: '', description: '', photo_url: '' });

export default function HallOfFamePage() {
  const { hallOfFameEntries, addHallOfFameEntry, updateHallOfFameEntry, deleteHallOfFameEntry, uploadFileToBucket } = useData();
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!photoFile) { setPreviewUrl(form.photo_url); return; }
    const objectUrl = URL.createObjectURL(photoFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photoFile, form.photo_url]);

  const resetForm = () => {
    setForm(emptyForm());
    setPhotoFile(null);
    setEditingId(null);
  };

  const editEntry = (entry: HallOfFameEntry) => {
    setForm({ name: entry.name, title: entry.title, year: entry.year ? String(entry.year) : '', description: entry.description || '', photo_url: entry.photo_url || '' });
    setPhotoFile(null);
    setEditingId(entry.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const values: Omit<HallOfFameEntry, 'id' | 'created_at' | 'updated_at'> = {
      name: form.name.trim(),
      title: form.title.trim(),
      year: form.year ? Number(form.year) : null,
      description: form.description.trim(),
      photo_url: form.photo_url,
    };
    try {
      if (photoFile) {
        const safeName = photoFile.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const upload = await uploadFileToBucket('images', photoFile, `hall-of-fame/${crypto.randomUUID()}-${safeName}`);
        if (!upload) throw new Error('The portrait could not be uploaded. Check the images bucket policy.');
        values.photo_url = upload.publicUrl;
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not upload this portrait.');
      setSaving(false);
      return;
    }

    const saved = editingId
      ? await updateHallOfFameEntry(editingId, values)
      : await addHallOfFameEntry(values);
    if (saved) {
      toast.success(editingId ? 'Hall of Fame profile updated.' : 'Profile added to the Hall of Fame.');
      resetForm();
    } else {
      toast.error('Could not save this profile. Run the Hall of Fame Supabase migration and check admin permissions.');
    }
    setSaving(false);
  };

  const removeEntry = async (entry: HallOfFameEntry) => {
    if (!window.confirm(`Remove ${entry.name} from the Hall of Fame?`)) return;
    await deleteHallOfFameEntry(entry.id);
    toast.success('Hall of Fame profile deleted.');
    if (editingId === entry.id) resetForm();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h2 className="mb-2 flex items-center gap-2 text-2xl text-white"><Award className="h-6 w-6 text-amber-300" />Hall of Fame</h2>
        <p className="text-gray-300">Add chess personalities and their portraits. Saved profiles appear on the public Home page.</p>
      </div>

      <Card className="glass-royal hall-of-fame-form-card border-purple-300/70">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-semibold text-gray-800">Player name</Label>
                <Input required maxLength={255} value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} className="border-purple-300 bg-white text-gray-900 placeholder:text-gray-500" placeholder="e.g. Grandmaster Name" />
              </div>
              <div className="space-y-2">
                <Label className="font-semibold text-gray-800">Title or achievement</Label>
                <Input required maxLength={255} value={form.title} onChange={event => setForm(current => ({ ...current, title: event.target.value }))} className="border-purple-300 bg-white text-gray-900 placeholder:text-gray-500" placeholder="e.g. Bangladesh National Champion" />
              </div>
              <div className="space-y-2">
                <Label className="font-semibold text-gray-800">Year (optional)</Label>
                <Input type="number" min="1800" max="2200" value={form.year} onChange={event => setForm(current => ({ ...current, year: event.target.value }))} className="border-purple-300 bg-white text-gray-900 placeholder:text-gray-500 [color-scheme:light]" placeholder="Year of achievement" />
              </div>
              <div className="space-y-2">
                <Label className="font-semibold text-gray-800">Portrait photo</Label>
                <Input type="file" accept="image/*" onChange={event => setPhotoFile(event.target.files?.[0] || null)} className="h-auto border-purple-300 bg-white py-2 text-gray-900 file:mr-3 file:rounded-md file:bg-purple-100 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-purple-800" />
              </div>
            </div>

            {(previewUrl || photoFile) && (
              <div className="flex items-center gap-4 rounded-xl border border-purple-200 bg-purple-50 p-3">
                {previewUrl ? <img src={previewUrl} alt="Hall of Fame portrait preview" className="h-16 w-16 rounded-full object-cover" /> : <ImagePlus className="h-8 w-8 text-purple-300" />}
                <p className="text-sm text-gray-700">{photoFile?.name || 'Current profile photo'}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label className="font-semibold text-gray-800">Biography and achievements</Label>
              <Textarea value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))} className="min-h-28 border-purple-300 bg-white text-gray-900 placeholder:text-gray-500" placeholder="Add a short biography, titles and notable achievements" />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving} className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                {editingId ? <Save className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add to Hall of Fame'}
              </Button>
              {editingId && <Button type="button" variant="outline" onClick={resetForm} className="border-purple-400/40 text-gray-200"><X className="mr-2 h-4 w-4" />Cancel edit</Button>}
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h3 className="text-xl font-semibold text-white">Published Hall of Fame profiles</h3>
        {hallOfFameEntries.length === 0 && <p className="rounded-xl border border-white/10 bg-white/5 p-5 text-gray-300">No profiles added yet.</p>}
        {hallOfFameEntries.map(entry => (
          <Card key={entry.id} className="glass-royal border-purple-500/30">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex min-w-0 items-center gap-4">
                {entry.photo_url ? <img src={entry.photo_url} alt={`${entry.name} portrait`} className="h-16 w-16 shrink-0 rounded-full object-cover" /> : <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-200"><Award className="h-7 w-7" /></span>}
                <div className="min-w-0"><h4 className="font-semibold text-white">{entry.name}</h4><p className="text-sm text-purple-200">{entry.title}{entry.year ? ` · ${entry.year}` : ''}</p>{entry.description && <p className="mt-1 line-clamp-2 text-sm text-gray-300">{entry.description}</p>}</div>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => editEntry(entry)} className="border-purple-300/40 text-purple-100"><Edit className="mr-2 h-4 w-4" />Edit</Button>
                <Button type="button" variant="outline" onClick={() => void removeEntry(entry)} className="border-red-400/40 text-red-300"><Trash2 className="mr-2 h-4 w-4" />Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
