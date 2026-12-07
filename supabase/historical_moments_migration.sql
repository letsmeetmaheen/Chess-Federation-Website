-- Run once in Supabase SQL Editor to make the Home page Historical Moments editable.
CREATE TABLE IF NOT EXISTS public.historical_moments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.historical_moments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to historical moments" ON public.historical_moments;
CREATE POLICY "Allow public read access to historical moments"
  ON public.historical_moments FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow authenticated users to add historical moments" ON public.historical_moments;
CREATE POLICY "Allow authenticated users to add historical moments"
  ON public.historical_moments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Allow authenticated users to update historical moments" ON public.historical_moments;
CREATE POLICY "Allow authenticated users to update historical moments"
  ON public.historical_moments FOR UPDATE
  USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Allow authenticated users to delete historical moments" ON public.historical_moments;
CREATE POLICY "Allow authenticated users to delete historical moments"
  ON public.historical_moments FOR DELETE USING (auth.role() = 'authenticated');

-- Keep the five moments already shown on the Home page as editable database rows.
INSERT INTO public.historical_moments (year, title)
SELECT seed.year, seed.title
FROM (VALUES
  (2024, 'Dinajpur District Championship - Record 200+ participants'),
  (2023, 'First International Master from Dinajpur'),
  (2022, 'Youth Development Program Launch'),
  (2021, 'Women''s Chess Initiative Success'),
  (2020, 'Digital Tournament Platform Introduced')
) AS seed(year, title)
WHERE NOT EXISTS (SELECT 1 FROM public.historical_moments);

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
         AND c.relname = 'historical_moments'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.historical_moments;
  END IF;
END $$;
