-- Run this file in the Supabase SQL Editor to enable editable committee ratings.
ALTER TABLE public.committee_members
ADD COLUMN IF NOT EXISTS rating INTEGER;
