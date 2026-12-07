import { useEffect, useState } from 'react';
import { CalendarDays, Edit, ImagePlus, Plus, Save, Trash2, Trophy, X } from 'lucide-react';
import { toast } from 'sonner';
import { useData, TournamentResult } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';

type FormValues = Omit<TournamentResult, 'id' | 'created_at' | 'updated_at'>;
const places: { key: keyof FormValues; photoKey: keyof FormValues; label: string }[] = [
  { key: 'champion', photoKey: 'champion_photo_url', label: 'Champion' },
  { key: 'runner_up', photoKey: 'runner_up_photo_url', label: 'Runner-up' },
  { key: 'third_place', photoKey: 'third_place_photo_url', label: '3rd place' },
  { key: 'fourth_place', photoKey: 'fourth_place_photo_url', label: '4th place' },
  { key: 'fifth_place', photoKey: 'fifth_place_photo_url', label: '5th place' },
  { key: 'sixth_place', photoKey: 'sixth_place_photo_url', label: '6th place' },
  { key: 'seventh_place', photoKey: 'seventh_place_photo_url', label: '7th place' },
  { key: 'eighth_place', photoKey: 'eighth_place_photo_url', label: '8th place' },
  { key: 'ninth_place', photoKey: 'ninth_place_photo_url', label: '9th place' },
  { key: 'tenth_place', photoKey: 'tenth_place_photo_url', label: '10th place' },
];

function PlayerPhotoPreview({ file, url, name }: { file?: File; url?: string; name: string }) {
  const [preview, setPreview] = useState(url || '');
  useEffect(() => {
    if (!file) { setPreview(url || ''); return; }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, url]);
  return preview
    ? <img src={preview} alt={`${name} photo preview`} className="h-12 w-12 rounded-full border border-purple-300/40 object-cover" />
    : <span className="grid h-12 w-12 place-items-center rounded-full border border-dashed border-purple-300/40 text-gray-400"><ImagePlus className="h-5 w-5" /></span>;
}

const blankForm = (): FormValues => ({
  tournament_name: '',
  tournament_date: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
  tournament_start_time: '', tournament_end_time: '',
  champion: '', runner_up: '', third_place: '', fourth_place: '', fifth_place: '',
  sixth_place: '', seventh_place: '', eighth_place: '', ninth_place: '', tenth_place: '', details: '',
});

export default function TournamentResultsPage() {
  const { tournamentResults, addTournamentResult, updateTournamentResult, deleteTournamentResult, uploadFileToBucket } = useData();
  const [form, setForm] = useState<FormValues>(blankForm);
  const [photoFiles, setPhotoFiles] = useState<Partial<Record<keyof FormValues, File>>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const editResult = (result: TournamentResult) => {
    const values: FormValues = {
      tournament_name: result.tournament_name,
      tournament_date: result.tournament_date,
      tournament_start_time: result.tournament_start_time?.slice(0, 5) || '',
      tournament_end_time: result.tournament_end_time?.slice(0, 5) || '',
      champion: result.champion,
      runner_up: result.runner_up,
      third_place: result.third_place,
      fourth_place: result.fourth_place,
      fifth_place: result.fifth_place,
      sixth_place: result.sixth_place,
      seventh_place: result.seventh_place,
      eighth_place: result.eighth_place,
      ninth_place: result.ninth_place,
      tenth_place: result.tenth_place,
      champion_photo_url: result.champion_photo_url,
      runner_up_photo_url: result.runner_up_photo_url,
      third_place_photo_url: result.third_place_photo_url,
      fourth_place_photo_url: result.fourth_place_photo_url,
      fifth_place_photo_url: result.fifth_place_photo_url,
      sixth_place_photo_url: result.sixth_place_photo_url,
      seventh_place_photo_url: result.seventh_place_photo_url,
      eighth_place_photo_url: result.eighth_place_photo_url,
      ninth_place_photo_url: result.ninth_place_photo_url,
      tenth_place_photo_url: result.tenth_place_photo_url,
      details: result.details,
    };
    setForm({ ...blankForm(), ...values });
    setEditingId(result.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setForm(blankForm());
    setPhotoFiles({});
    setEditingId(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const result: FormValues = {
      ...form,
      tournament_name: form.tournament_name.trim(),
      tournament_start_time: form.tournament_start_time?.trim() || null,
      tournament_end_time: form.tournament_end_time?.trim() || null,
    };
    try {
      for (const place of places) {
        const file = photoFiles[place.photoKey];
        if (!file) continue;
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const upload = await uploadFileToBucket('images', file, `tournament-results/${crypto.randomUUID()}-${safeName}`);
        if (!upload) throw new Error('The player photo could not be uploaded.');
        result[place.photoKey] = upload.publicUrl;
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'A player photo could not be uploaded.');
      setSaving(false);
      return;
    }
    const saved = editingId
      ? await updateTournamentResult(editingId, result)
      : await addTournamentResult(result);
    if (saved) {
      toast.success(editingId ? 'Tournament result updated.' : 'Tournament result added to the Notice Board.');
      resetForm();
    } else {
      toast.error('Could not save the tournament result. Check the database migration and try again.');
    }
    setSaving(false);
  };

  const handleDelete = async (result: TournamentResult) => {
    if (!window.confirm(`Delete ${result.tournament_name} from the Notice Board?`)) return;
    await deleteTournamentResult(result.id);
    toast.success('Tournament result deleted.');
    if (editingId === result.id) resetForm();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h2 className="mb-2 text-2xl text-white">Tournament Notice Board</h2>
        <p className="text-gray-300">Add tournament dates, winners and final positions. Saved updates appear on the public Notice Board.</p>
      </div>

      <Card className="glass-royal bg-purple-950/90 border-purple-500/30">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-gray-200">Tournament name</Label>
                <Input required maxLength={255} value={form.tournament_name} onChange={event => setForm(current => ({ ...current, tournament_name: event.target.value }))} className="border-purple-400/40 bg-white/10 text-white placeholder:text-gray-400" placeholder="e.g. Dinajpur Open Chess Championship" />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-200">Tournament date</Label>
                <Input required type="date" value={form.tournament_date} onChange={event => setForm(current => ({ ...current, tournament_date: event.target.value }))} className="border-purple-400/40 bg-white/10 text-white [color-scheme:dark]" />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-200">Start time (Bangladesh)</Label>
                <Input type="time" value={form.tournament_start_time || ''} onChange={event => setForm(current => ({ ...current, tournament_start_time: event.target.value }))} className="border-purple-400/40 bg-white/10 text-white [color-scheme:dark]" />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-200">End time (optional)</Label>
                <Input type="time" value={form.tournament_end_time || ''} onChange={event => setForm(current => ({ ...current, tournament_end_time: event.target.value }))} className="border-purple-400/40 bg-white/10 text-white [color-scheme:dark]" />
              </div>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><Trophy className="h-4 w-4 text-amber-300" />Final standings</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {places.map(place => (
                  <div key={place.key} className="space-y-2 rounded-xl border border-purple-400/20 bg-white/5 p-3">
                    <Label className="text-gray-200">{place.label}</Label>
                    <Input value={String(form[place.key] || '')} onChange={event => setForm(current => ({ ...current, [place.key]: event.target.value }))} className="border-purple-400/40 bg-white/10 text-white placeholder:text-gray-400" placeholder="Player name" />
                    <div className="flex items-center gap-3">
                      <PlayerPhotoPreview file={photoFiles[place.photoKey]} url={String(form[place.photoKey] || '')} name={place.label} />
                      <div className="min-w-0 flex-1">
                        <Label htmlFor={`photo-${place.key}`} className="text-xs text-purple-200">Player photo (optional)</Label>
                        <Input id={`photo-${place.key}`} type="file" accept="image/*" onChange={event => setPhotoFiles(current => ({ ...current, [place.photoKey]: event.target.files?.[0] }))} className="mt-1 h-auto border-purple-400/30 bg-white/10 px-2 py-1.5 text-xs text-gray-200 file:mr-2 file:text-purple-100" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-200">Tournament details</Label>
              <Textarea value={form.details || ''} onChange={event => setForm(current => ({ ...current, details: event.target.value }))} className="min-h-24 border-purple-400/40 bg-white/10 text-white placeholder:text-gray-400" placeholder="Venue, format, highlights, or other details" />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving} className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                {editingId ? <Save className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Publish to Notice Board'}
              </Button>
              {editingId && <Button type="button" variant="outline" onClick={resetForm} className="border-purple-400/40 text-gray-200"><X className="mr-2 h-4 w-4" />Cancel edit</Button>}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-white">Published tournament updates</h3>
        {tournamentResults.length === 0 && <p className="rounded-xl border border-white/10 bg-white/5 p-5 text-gray-300">No tournament updates yet.</p>}
        {tournamentResults.map(result => (
          <Card key={result.id} className="glass-royal bg-purple-950/70 border-purple-500/30">
            <CardContent className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div>
                <h4 className="text-lg font-semibold text-white">{result.tournament_name}</h4>
                <p className="mt-1 flex items-center gap-2 text-sm text-purple-200"><CalendarDays className="h-4 w-4" />{new Date(`${result.tournament_date}T00:00:00`).toLocaleDateString()}</p>
                {result.tournament_start_time && <p className="mt-1 text-sm text-purple-200">{result.tournament_start_time.slice(0, 5)}{result.tournament_end_time ? ` – ${result.tournament_end_time.slice(0, 5)}` : ''} · Bangladesh time</p>}
                <p className="mt-2 text-sm text-gray-300">Champion: {result.champion || 'Not entered'} · Runner-up: {result.runner_up || 'Not entered'}</p>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => editResult(result)} className="border-purple-300/40 text-purple-100"><Edit className="mr-2 h-4 w-4" />Edit</Button>
                <Button type="button" variant="outline" onClick={() => void handleDelete(result)} className="border-red-400/40 text-red-300"><Trash2 className="mr-2 h-4 w-4" />Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
