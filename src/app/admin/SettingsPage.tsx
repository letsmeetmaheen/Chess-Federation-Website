import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Save } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { DEFAULT_IMPACT_STATS, ImpactStats } from '../contexts/DataContext';

export default function SettingsPage() {
  const { settings, updateSettings } = useData();
  const [impactStats, setImpactStats] = useState<ImpactStats>(settings.impact_stats || DEFAULT_IMPACT_STATS);
  const [formData, setFormData] = useState(() => ({
    organization_name: settings.organization_name || '',
    email: settings.email || settings.contact?.email || '',
    phone: settings.phone || settings.contact?.phone || '',
    address: settings.address || settings.contact?.address || '',
    website: settings.website || '',
    social_facebook: settings.social_facebook || '',
    social_youtube: settings.social_youtube || '',
    social_whatsapp: settings.social_whatsapp || '',
  }));

  useEffect(() => {
    setFormData(current => ({
      ...current,
      organization_name: settings.organization_name || current.organization_name,
      email: settings.email || settings.contact?.email || current.email,
      phone: settings.phone || settings.contact?.phone || current.phone,
      address: settings.address || settings.contact?.address || current.address,
      website: settings.website || current.website,
      social_facebook: settings.social_facebook || '',
      social_youtube: settings.social_youtube || '',
      social_whatsapp: settings.social_whatsapp || '',
    }));
  }, [settings]);

  useEffect(() => {
    setImpactStats(settings.impact_stats || DEFAULT_IMPACT_STATS);
  }, [settings.impact_stats]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = await updateSettings(formData);
    if (saved) toast.success('Settings saved successfully');
    else toast.error('Could not save settings. Check the settings database migration and try again.');
  };

  const handleImpactStatsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = await updateSettings({ impact_stats: impactStats });
    if (saved) toast.success('Impact statistics updated on the website');
    else toast.error('Could not save impact statistics. Check the Supabase migration and try again.');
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
          Settings changes will update the footer, contact page, and site branding
        </p>
      </motion.div>

      <div>
        <h2 className="text-2xl text-white mb-2">Settings</h2>
        <p className="text-gray-400">Configure site settings</p>
      </div>

      <form onSubmit={handleImpactStatsSubmit} className="space-y-6">
        <Card className="glass-royal border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-white">Impact in Numbers</CardTitle>
            <p className="text-sm text-gray-400">Edit the heading, description, and four statistics shown on the homepage.</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <Label className="text-gray-300">Heading</Label>
              <Input
                value={impactStats.heading}
                onChange={(e) => setImpactStats({ ...impactStats, heading: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
                required
              />
            </div>
            <div>
              <Label className="text-gray-300">Description</Label>
              <Input
                value={impactStats.subtitle}
                onChange={(e) => setImpactStats({ ...impactStats, subtitle: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
                required
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {impactStats.stats.map((stat, index) => (
                <div key={index} className="space-y-3 rounded-lg border border-purple-500/20 bg-white/[0.03] p-4">
                  <p className="font-medium text-white">Statistic {index + 1}</p>
                  <div>
                    <Label className="text-gray-300">Value</Label>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={stat.value}
                      onChange={(e) => setImpactStats(current => ({
                        ...current,
                        stats: current.stats.map((item, itemIndex) => itemIndex === index
                          ? { ...item, value: e.target.value === '' ? 0 : Number(e.target.value) }
                          : item),
                      }))}
                      className="bg-white/5 border-purple-500/30 text-white"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-[5rem_1fr] gap-3">
                    <div>
                      <Label className="text-gray-300">Suffix</Label>
                      <Input
                        value={stat.suffix}
                        onChange={(e) => setImpactStats(current => ({
                          ...current,
                          stats: current.stats.map((item, itemIndex) => itemIndex === index
                            ? { ...item, suffix: e.target.value }
                            : item),
                        }))}
                        className="bg-white/5 border-purple-500/30 text-white"
                        aria-label={`Statistic ${index + 1} suffix`}
                      />
                    </div>
                    <div>
                      <Label className="text-gray-300">Label</Label>
                      <Input
                        value={stat.label}
                        onChange={(e) => setImpactStats(current => ({
                          ...current,
                          stats: current.stats.map((item, itemIndex) => itemIndex === index
                            ? { ...item, label: e.target.value }
                            : item),
                        }))}
                        className="bg-white/5 border-purple-500/30 text-white"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 royal-glow">
              <Save className="w-5 h-5 mr-2" />
              Save Impact Section
            </Button>
          </CardContent>
        </Card>
      </form>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="glass-royal border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-white">General Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-gray-300">Site Name</Label>
              <Input
                value={formData.organization_name}
                onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
                required
              />
            </div>
            <div>
              <Label className="text-gray-300">Website</Label>
              <Input
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-royal border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-white">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-gray-300">Email</Label>
              <Input
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
                required
              />
            </div>
            <div>
              <Label className="text-gray-300">Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
                required
              />
            </div>
            <div>
              <Label className="text-gray-300">Address</Label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
                required
              />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-royal border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-white">Social Media Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-gray-300">Facebook</Label>
              <Input
                value={formData.social_facebook}
                onChange={(e) => setFormData({ ...formData, social_facebook: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">YouTube</Label>
              <Input
                value={formData.social_youtube}
                onChange={(e) => setFormData({ ...formData, social_youtube: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">WhatsApp</Label>
              <Input
                value={formData.social_whatsapp}
                onChange={(e) => setFormData({ ...formData, social_whatsapp: e.target.value })}
                className="bg-white/5 border-purple-500/30 text-white"
              />
            </div>
          </CardContent>
        </Card>


        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 royal-glow">
            <Save className="w-5 h-5 mr-2" />
            Save Settings
          </Button>
        </motion.div>
      </form>
    </div>
  );
}
