import { useState } from 'react';
import { Edit, History, Plus, Save, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { JourneyMoment, useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';

type JourneyForm = { year: string; title: string; description: string };
const emptyForm = (): JourneyForm => ({ year: String(new Date().getFullYear()), title: '', description: '' });

export default function OurJourneyPage() {
  const { journeyMoments, addJourneyMoment, updateJourneyMoment, deleteJourneyMoment } = useData();
  const [form, setForm] = useState<JourneyForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
  };

  const editMoment = (moment: JourneyMoment) => {
    setForm({ year: String(moment.year), title: moment.title, description: moment.description || '' });
    setEditingId(moment.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const values = {
      year: Number(form.year),
      title: form.title.trim(),
      description: form.description.trim(),
    };
    const saved = editingId
      ? await updateJourneyMoment(editingId, values)
      : await addJourneyMoment(values);
    if (saved) {
      toast.success(editingId ? 'Our Journey moment updated.' : 'Moment added to Our Journey.');
      resetForm();
    } else {
      toast.error('Could not save this moment. Run the journey_moments Supabase migration and check admin permissions.');
    }
    setSaving(false);
  };

  const removeMoment = async (moment: JourneyMoment) => {
    if (!window.confirm(`Delete “${moment.title}” from Our Journey?`)) return;
    const deleted = await deleteJourneyMoment(moment.id);
    if (deleted) {
      toast.success('Journey moment deleted.');
      if (editingId === moment.id) resetForm();
    } else {
      toast.error('Could not delete this moment. Check admin permissions and try again.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="mb-2 flex items-center gap-2 text-2xl text-white"><History className="h-6 w-6 text-purple-300" />Our Journey</h2>
        <p className="text-gray-300">Add, edit, or remove milestones shown in the Home page Our Journey timeline.</p>
      </div>

      <Card className="glass-royal bg-purple-950/90 border-purple-500/30">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[150px_1fr]">
              <div className="space-y-2">
                <Label className="text-gray-200">Year</Label>
                <Input
                  required
                  type="number"
                  min="1800"
                  max="2200"
                  value={form.year}
                  onChange={event => setForm(current => ({ ...current, year: event.target.value }))}
                  className="border-purple-400/40 bg-white/10 text-white [color-scheme:dark]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-200">Milestone title</Label>
                <Input
                  required
                  maxLength={255}
                  value={form.title}
                  onChange={event => setForm(current => ({ ...current, title: event.target.value }))}
                  className="border-purple-400/40 bg-white/10 text-white placeholder:text-gray-400"
                  placeholder="e.g. First Tournament"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-gray-200">Details</Label>
              <Textarea
                value={form.description}
                onChange={event => setForm(current => ({ ...current, description: event.target.value }))}
                className="min-h-24 border-purple-400/40 bg-white/10 text-white placeholder:text-gray-400"
                placeholder="Describe this milestone"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving} className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                {editingId ? <Save className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add to Our Journey'}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm} className="border-purple-400/40 text-gray-200">
                  <X className="mr-2 h-4 w-4" />Cancel edit
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h3 className="text-xl font-semibold text-white">Home page journey timeline</h3>
        {journeyMoments.length === 0 && (
          <p className="rounded-xl border border-white/10 bg-white/5 p-5 text-gray-300">No journey milestones found. Run the Supabase migration to load the current timeline.</p>
        )}
        {journeyMoments.map(moment => (
          <Card key={moment.id} className="glass-royal bg-purple-950/70 border-purple-500/30">
            <CardContent className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="flex items-start gap-4">
                <span className="grid h-12 min-w-12 place-items-center rounded-full bg-gradient-to-br from-purple-600 to-blue-600 px-2 font-semibold text-white">{moment.year}</span>
                <div>
                  <h4 className="font-semibold text-white">{moment.title}</h4>
                  {moment.description && <p className="mt-1 text-sm text-gray-300">{moment.description}</p>}
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => editMoment(moment)} className="border-purple-300/40 text-purple-100">
                  <Edit className="mr-2 h-4 w-4" />Edit
                </Button>
                <Button type="button" variant="outline" onClick={() => void removeMoment(moment)} className="border-red-400/40 text-red-300">
                  <Trash2 className="mr-2 h-4 w-4" />Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {journeyMoments.length > 0 && (
          <p className="text-xs text-gray-400">Milestones appear in year order on the Home page.</p>
        )}
      </section>
    </div>
  );
}
