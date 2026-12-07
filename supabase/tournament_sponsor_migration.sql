-- Run this once in Supabase SQL Editor to enable the editable tournament sponsor profile.
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS sponsor_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS sponsor_photo_url VARCHAR(1000);

UPDATE public.settings
SET sponsor_name = COALESCE(NULLIF(sponsor_name, ''), 'মোঃ নাদিম')
WHERE sponsor_name IS NULL OR sponsor_name = '';
