-- Run once in the Supabase SQL Editor to enable the managed Hall of Fame.
BEGIN;

CREATE TABLE IF NOT EXISTS public.hall_of_fame (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  year INTEGER,
  description TEXT,
  photo_url VARCHAR(1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.hall_of_fame ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.hall_of_fame TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.hall_of_fame TO authenticated;

DROP POLICY IF EXISTS "Public can read Hall of Fame" ON public.hall_of_fame;
CREATE POLICY "Public can read Hall of Fame"
  ON public.hall_of_fame FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated admins can add Hall of Fame entries" ON public.hall_of_fame;
CREATE POLICY "Authenticated admins can add Hall of Fame entries"
  ON public.hall_of_fame FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated admins can update Hall of Fame entries" ON public.hall_of_fame;
CREATE POLICY "Authenticated admins can update Hall of Fame entries"
  ON public.hall_of_fame FOR UPDATE TO authenticated
  USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated admins can delete Hall of Fame entries" ON public.hall_of_fame;
CREATE POLICY "Authenticated admins can delete Hall of Fame entries"
  ON public.hall_of_fame FOR DELETE TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE INDEX IF NOT EXISTS hall_of_fame_year_idx
  ON public.hall_of_fame (year DESC, created_at DESC);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'hall_of_fame'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.hall_of_fame;
  END IF;
END $$;

COMMIT;
