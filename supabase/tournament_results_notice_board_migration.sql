-- Run once in Supabase SQL Editor to enable the public tournament Notice Board.
CREATE TABLE IF NOT EXISTS public.tournament_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_name VARCHAR(255) NOT NULL,
  tournament_date DATE NOT NULL,
  champion VARCHAR(255),
  runner_up VARCHAR(255),
  third_place VARCHAR(255),
  fourth_place VARCHAR(255),
  fifth_place VARCHAR(255),
  sixth_place VARCHAR(255),
  seventh_place VARCHAR(255),
  eighth_place VARCHAR(255),
  ninth_place VARCHAR(255),
  tenth_place VARCHAR(255),
  details TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.tournament_results ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.tournament_results
  ADD COLUMN IF NOT EXISTS champion_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS runner_up_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS third_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS fourth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS fifth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS sixth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS seventh_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS eighth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS ninth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS tenth_place_photo_url VARCHAR(1000);

DROP POLICY IF EXISTS "Allow public read access to tournament results" ON public.tournament_results;
CREATE POLICY "Allow public read access to tournament results"
  ON public.tournament_results FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow authenticated users to add tournament results" ON public.tournament_results;
CREATE POLICY "Allow authenticated users to add tournament results"
  ON public.tournament_results FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Allow authenticated users to update tournament results" ON public.tournament_results;
CREATE POLICY "Allow authenticated users to update tournament results"
  ON public.tournament_results FOR UPDATE
  USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Allow authenticated users to delete tournament results" ON public.tournament_results;
CREATE POLICY "Allow authenticated users to delete tournament results"
  ON public.tournament_results FOR DELETE USING (auth.role() = 'authenticated');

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
         AND c.relname = 'tournament_results'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.tournament_results;
  END IF;
END $$;
