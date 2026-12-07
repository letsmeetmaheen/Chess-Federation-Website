import { useEffect, useState } from 'react';
import { ImagePlus, Save, Trophy } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';

export default function SponsorProfilePage() {
  const { settings, committeeMembers, updateSettings, uploadFileToBucket } = useData();
  const [name, setName] = useState(settings.sponsor_name || 'মোঃ নাদিম');
  const [photoUrl, setPhotoUrl] = useState(settings.sponsor_photo_url || '');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(settings.sponsor_photo_url || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const sponsorName = settings.sponsor_name || 'মোঃ নাদিম';
    const committeePhoto = committeeMembers.find(member => member.name === sponsorName)?.photo_url || '';
    setName(sponsorName);
    setPhotoUrl(settings.sponsor_photo_url || committeePhoto);
  }, [settings.sponsor_name, settings.sponsor_photo_url, committeeMembers]);

  useEffect(() => {
    if (!photoFile) {
      setPreviewUrl(photoUrl);
      return;
    }
    const objectUrl = URL.createObjectURL(photoFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photoFile, photoUrl]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      let nextPhotoUrl = photoUrl;
      if (photoFile) {
        const upload = await uploadFileToBucket(
          'images',
          photoFile,
          `sponsors/${crypto.randomUUID()}-${photoFile.name.replace(/\s+/g, '-')}`,
        );
        nextPhotoUrl = upload.publicUrl;
      }

      const saved = await updateSettings({ sponsor_name: name.trim(), sponsor_photo_url: nextPhotoUrl });
      if (!saved) {
        toast.error('Sponsor profile could not be saved. Please try again.');
        return;
      }
      setPhotoUrl(nextPhotoUrl);
      setPhotoFile(null);
      toast.success('Tournament sponsor profile updated.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Sponsor photo could not be uploaded.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="mb-2 text-2xl text-white">Tournament Sponsor</h2>
        <p className="text-gray-300">Update the person shown when visitors select “Sponsor a Tournament”.</p>
      </div>

      <Card className="glass-royal bg-purple-950/90 border-purple-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white"><Trophy className="h-5 w-5 text-amber-400" />Sponsor profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="grid h-36 w-36 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-purple-950/60 text-4xl font-bold text-amber-200">
                {previewUrl ? (
                  <img src={previewUrl} alt="Sponsor profile preview" className="h-full w-full object-contain" />
                ) : name.slice(0, 2)}
              </div>
              <div className="w-full space-y-3">
                <div>
                  <Label htmlFor="sponsor-name" className="text-gray-300">Display name</Label>
                  <Input id="sponsor-name" value={name} onChange={event => setName(event.target.value)} required className="mt-1 border-purple-500/30 bg-white/5 text-white" />
                </div>
                <div>
                  <Label htmlFor="sponsor-photo" className="text-gray-300">Profile photo</Label>
                  <Input id="sponsor-photo" type="file" accept="image/*" onChange={event => setPhotoFile(event.target.files?.[0] ?? null)} className="mt-1 border-purple-500/30 bg-white/5 text-white file:text-purple-200" />
                  <p className="mt-1 text-xs text-gray-400">Image files up to 5 MB.</p>
                </div>
              </div>
            </div>
            <Button type="submit" disabled={isSaving} className="bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 disabled:opacity-60">
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save sponsor profile'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2 text-sm text-gray-400"><ImagePlus className="h-4 w-4" />The selected image is uploaded to the existing images bucket.</div>
    </div>
  );
}
