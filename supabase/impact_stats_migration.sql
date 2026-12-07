-- Run this once in the Supabase SQL Editor to enable editing the homepage impact section.
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS impact_stats JSONB;
