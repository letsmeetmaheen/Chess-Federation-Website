-- Run this complete, repeatable setup in the Supabase SQL Editor.
-- Public visitors can read results; only signed-in Supabase users can write.

CREATE TABLE IF NOT EXISTS public.tournament_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_name VARCHAR(255) NOT NULL,
  tournament_date DATE NOT NULL,
  tournament_start_time TIME,
  tournament_end_time TIME,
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
  champion_photo_url VARCHAR(1000),
  runner_up_photo_url VARCHAR(1000),
  third_place_photo_url VARCHAR(1000),
  fourth_place_photo_url VARCHAR(1000),
  fifth_place_photo_url VARCHAR(1000),
  sixth_place_photo_url VARCHAR(1000),
  seventh_place_photo_url VARCHAR(1000),
  eighth_place_photo_url VARCHAR(1000),
  ninth_place_photo_url VARCHAR(1000),
  tenth_place_photo_url VARCHAR(1000),
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add fields to an existing tournament_results table safely.
ALTER TABLE public.tournament_results
  ADD COLUMN IF NOT EXISTS tournament_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS tournament_date DATE,
  ADD COLUMN IF NOT EXISTS tournament_start_time TIME,
  ADD COLUMN IF NOT EXISTS tournament_end_time TIME,
  ADD COLUMN IF NOT EXISTS champion VARCHAR(255),
  ADD COLUMN IF NOT EXISTS runner_up VARCHAR(255),
  ADD COLUMN IF NOT EXISTS third_place VARCHAR(255),
  ADD COLUMN IF NOT EXISTS fourth_place VARCHAR(255),
  ADD COLUMN IF NOT EXISTS fifth_place VARCHAR(255),
  ADD COLUMN IF NOT EXISTS sixth_place VARCHAR(255),
  ADD COLUMN IF NOT EXISTS seventh_place VARCHAR(255),
  ADD COLUMN IF NOT EXISTS eighth_place VARCHAR(255),
  ADD COLUMN IF NOT EXISTS ninth_place VARCHAR(255),
  ADD COLUMN IF NOT EXISTS tenth_place VARCHAR(255),
  ADD COLUMN IF NOT EXISTS champion_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS runner_up_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS third_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS fourth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS fifth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS sixth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS seventh_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS eighth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS ninth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS tenth_place_photo_url VARCHAR(1000),
  ADD COLUMN IF NOT EXISTS details TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE public.tournament_results ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.tournament_results TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tournament_results TO authenticated;

DROP POLICY IF EXISTS "Allow public read access to tournament results" ON public.tournament_results;
CREATE POLICY "Allow public read access to tournament results"
  ON public.tournament_results FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to add tournament results" ON public.tournament_results;
CREATE POLICY "Allow authenticated users to add tournament results"
  ON public.tournament_results FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow authenticated users to update tournament results" ON public.tournament_results;
CREATE POLICY "Allow authenticated users to update tournament results"
  ON public.tournament_results FOR UPDATE TO authenticated
  USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow authenticated users to delete tournament results" ON public.tournament_results;
CREATE POLICY "Allow authenticated users to delete tournament results"
  ON public.tournament_results FOR DELETE TO authenticated USING (auth.uid() IS NOT NULL);
