-- Run once in the Supabase SQL Editor to let admins set the Practice Zone link.
-- The WhatsApp column is also included because the Settings form saves that field.

ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS live_tournament_link TEXT,
  ADD COLUMN IF NOT EXISTS social_whatsapp VARCHAR(100);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.settings TO authenticated;

DROP POLICY IF EXISTS "Allow public read access to settings" ON public.settings;
CREATE POLICY "Allow public read access to settings"
  ON public.settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to manage settings" ON public.settings;
CREATE POLICY "Allow authenticated users to manage settings"
  ON public.settings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow authenticated users to update settings" ON public.settings;
CREATE POLICY "Allow authenticated users to update settings"
  ON public.settings FOR UPDATE TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);
