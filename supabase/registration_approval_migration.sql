-- Run this migration once in Supabase SQL Editor to make tournament
-- registrations visible to admins and approvable from the admin panel.
BEGIN;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS tournament_link TEXT;

CREATE TABLE IF NOT EXISTS public.registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  player_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  mobile_number VARCHAR(20),
  bkash_transaction_id VARCHAR(100),
  fide_id VARCHAR(50),
  date_of_birth DATE,
  address TEXT,
  rating INTEGER,
  category VARCHAR(100) DEFAULT 'Open',
  payment_status VARCHAR(50) NOT NULL DEFAULT 'pending',
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS player_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
  ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(20),
  ADD COLUMN IF NOT EXISTS bkash_transaction_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS fide_id VARCHAR(50),
  ADD COLUMN IF NOT EXISTS date_of_birth DATE,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS rating INTEGER,
  ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'Open',
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS status VARCHAR(50) NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE public.registrations SET status = 'pending' WHERE status IS NULL OR status = '';
UPDATE public.registrations SET payment_status = 'pending' WHERE payment_status IS NULL OR payment_status = '';
UPDATE public.registrations SET player_name = 'Unknown Player' WHERE player_name IS NULL OR player_name = '';
UPDATE public.registrations SET email = 'unknown+' || id::TEXT || '@example.invalid' WHERE email IS NULL OR email = '';
ALTER TABLE public.registrations ALTER COLUMN player_name SET NOT NULL;
ALTER TABLE public.registrations ALTER COLUMN email SET NOT NULL;

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to approved registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow authenticated users to read all registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow public to create registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow authenticated users to manage registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow authenticated users to delete registrations" ON public.registrations;

CREATE POLICY "Allow authenticated users to read all registrations"
  ON public.registrations FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY "Allow public to create registrations"
  ON public.registrations FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'pending' AND payment_status = 'pending');

CREATE POLICY "Allow authenticated users to manage registrations"
  ON public.registrations FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin() AND status IN ('pending', 'approved', 'rejected'));

CREATE POLICY "Allow authenticated users to delete registrations"
  ON public.registrations FOR DELETE TO authenticated
  USING (public.is_admin());

GRANT SELECT, INSERT ON public.registrations TO anon, authenticated;
GRANT UPDATE, DELETE ON public.registrations TO authenticated;

CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON public.registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON public.registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_email ON public.registrations(email);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1
       FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'registrations'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.registrations;
  END IF;
END $$;

COMMIT;
