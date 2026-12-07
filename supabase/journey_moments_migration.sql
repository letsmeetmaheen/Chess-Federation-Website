-- Run once in Supabase SQL Editor to enable editing the Home page Our Journey timeline.
CREATE TABLE IF NOT EXISTS public.journey_moments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.journey_moments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to journey moments" ON public.journey_moments;
CREATE POLICY "Allow public read access to journey moments"
  ON public.journey_moments FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to add journey moments" ON public.journey_moments;
CREATE POLICY "Allow authenticated users to add journey moments"
  ON public.journey_moments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow authenticated users to update journey moments" ON public.journey_moments;
CREATE POLICY "Allow authenticated users to update journey moments"
  ON public.journey_moments FOR UPDATE TO authenticated
  USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow authenticated users to delete journey moments" ON public.journey_moments;
CREATE POLICY "Allow authenticated users to delete journey moments"
  ON public.journey_moments FOR DELETE TO authenticated
  USING (auth.uid() IS NOT NULL);

GRANT SELECT ON public.journey_moments TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.journey_moments TO authenticated;

INSERT INTO public.journey_moments (year, title, description)
SELECT seed.year, seed.title, seed.description
FROM (VALUES
  (2013, 'Foundation', 'Establishment of the Association of Chess Players, Dinajpur, Bangladesh'),
  (2015, 'First Tournament', 'Successfully organized district-level championship'),
  (2017, 'National Recognition', 'Officially recognized by Bangladesh Chess Federation'),
  (2020, 'Digital Era', 'Launched online training and tournaments'),
  (2025, 'Current Legacy', 'Leading chess development in northern Bangladesh')
) AS seed(year, title, description)
WHERE NOT EXISTS (SELECT 1 FROM public.journey_moments);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1
       FROM pg_publication_rel pr
       JOIN pg_class c ON c.oid = pr.prrelid
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE pr.prpubid = (SELECT oid FROM pg_publication WHERE pubname = 'supabase_realtime')
         AND n.nspname = 'public'
         AND c.relname = 'journey_moments'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.journey_moments;
  END IF;
END $$;
