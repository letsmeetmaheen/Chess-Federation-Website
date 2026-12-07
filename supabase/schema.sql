-- ============================================================================
-- CHESS FEDERATION WEBSITE - SUPABASE SCHEMA WITH RLS POLICIES
-- ============================================================================
-- This script creates all necessary tables with Row-Level Security (RLS)
-- policies to ensure data integrity and security.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- ============================================================================
-- 1. EVENTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  time TIME,
  location VARCHAR(255),
  category VARCHAR(50), -- Open, Women, Junior, Senior, Blitz, Rapid, Classical
  entry_fee VARCHAR(100),
  prize_pool VARCHAR(100),
  max_participants INTEGER DEFAULT 0,
  registered_count INTEGER DEFAULT 0,
  status VARCHAR(50) DEFAULT 'upcoming', -- upcoming, ongoing, completed
  description TEXT,
  tournament_link TEXT,
  image_url VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on events table
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to events
CREATE POLICY "Allow public read access to events"
  ON public.events
  FOR SELECT
  USING (true);

-- Policy: Allow authenticated users (admins) to insert, update, delete
CREATE POLICY "Allow authenticated users to manage events"
  ON public.events
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update events"
  ON public.events
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete events"
  ON public.events
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 2. NOTICES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  category VARCHAR(100),
  important BOOLEAN DEFAULT false,
  content TEXT,
  file_url VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on notices table
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to notices
CREATE POLICY "Allow public read access to notices"
  ON public.notices
  FOR SELECT
  USING (true);

-- Policy: Allow authenticated users (admins) to manage notices
CREATE POLICY "Allow authenticated users to manage notices"
  ON public.notices
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update notices"
  ON public.notices
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete notices"
  ON public.notices
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 3. NEWS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  summary VARCHAR(500),
  content TEXT,
  image_url VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on news table
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to news
CREATE POLICY "Allow public read access to news"
  ON public.news
  FOR SELECT
  USING (true);

-- Policy: Allow authenticated users (admins) to manage news
CREATE POLICY "Allow authenticated users to manage news"
  ON public.news
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update news"
  ON public.news
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete news"
  ON public.news
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 4. ANNOUNCEMENTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  category VARCHAR(100),
  content TEXT,
  status VARCHAR(50) DEFAULT 'active', -- active, inactive, archived
  pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on announcements table
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to active announcements
CREATE POLICY "Allow public read access to active announcements"
  ON public.announcements
  FOR SELECT
  USING (status = 'active');

-- Policy: Allow authenticated users (admins) to read all announcements
CREATE POLICY "Allow authenticated users to read all announcements"
  ON public.announcements
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Allow authenticated users (admins) to manage announcements
CREATE POLICY "Allow authenticated users to manage announcements"
  ON public.announcements
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update announcements"
  ON public.announcements
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete announcements"
  ON public.announcements
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 5. TOURNAMENT RESULTS / NOTICE BOARD
-- ============================================================================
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
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.tournament_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to tournament results"
  ON public.tournament_results FOR SELECT USING (true);
CREATE POLICY "Allow authenticated users to add tournament results"
  ON public.tournament_results FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update tournament results"
  ON public.tournament_results FOR UPDATE
  USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to delete tournament results"
  ON public.tournament_results FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================================================
-- 6. HISTORICAL MOMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.historical_moments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.historical_moments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to historical moments"
  ON public.historical_moments FOR SELECT USING (true);
CREATE POLICY "Allow authenticated users to add historical moments"
  ON public.historical_moments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update historical moments"
  ON public.historical_moments FOR UPDATE
  USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to delete historical moments"
  ON public.historical_moments FOR DELETE USING (auth.role() = 'authenticated');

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

-- ============================================================================
-- 6B. HOME PAGE OUR JOURNEY TIMELINE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.journey_moments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.journey_moments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to journey moments"
  ON public.journey_moments FOR SELECT USING (true);
CREATE POLICY "Allow authenticated users to add journey moments"
  ON public.journey_moments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update journey moments"
  ON public.journey_moments FOR UPDATE
  USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to delete journey moments"
  ON public.journey_moments FOR DELETE USING (auth.role() = 'authenticated');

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

-- ============================================================================
-- 7. REGISTRATIONS TABLE
-- ============================================================================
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
  category VARCHAR(100), -- Blitz, Rapid, Classical, Open, Women, Junior, Senior
  payment_status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed
  status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add these columns when upgrading an existing registrations table.
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(20);
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS bkash_transaction_id VARCHAR(100);
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS address TEXT;

-- Enable RLS on registrations table
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

-- Policy: Allow authenticated users (admins) to read all registrations
CREATE POLICY "Allow authenticated users to read all registrations"
  ON public.registrations
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Allow public to create registrations
CREATE POLICY "Allow public to create registrations"
  ON public.registrations
  FOR INSERT
  WITH CHECK (true);

-- Policy: Allow authenticated users (admins) to manage registrations
CREATE POLICY "Allow authenticated users to manage registrations"
  ON public.registrations
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete registrations"
  ON public.registrations
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- CONTACT MESSAGES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  message TEXT NOT NULL,
  status VARCHAR(30) DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can send contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Authenticated admins can read contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Authenticated admins can update contact messages" ON public.contact_messages;
CREATE POLICY "Public can send contact messages" ON public.contact_messages FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Authenticated admins can read contact messages" ON public.contact_messages FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated admins can update contact messages" ON public.contact_messages FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- ============================================================================
-- 8. COMMITTEE MEMBERS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.committee_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255),
  bio TEXT,
  photo_url VARCHAR(500),
  email VARCHAR(255),
  phone VARCHAR(20),
  social_facebook VARCHAR(500),
  social_twitter VARCHAR(500),
  social_instagram VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on committee_members table
ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to committee members
CREATE POLICY "Allow public read access to committee members"
  ON public.committee_members
  FOR SELECT
  USING (true);

-- Policy: Allow authenticated users (admins) to manage committee members
CREATE POLICY "Allow authenticated users to manage committee members"
  ON public.committee_members
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update committee members"
  ON public.committee_members
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete committee members"
  ON public.committee_members
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 9. PLAYERS TABLE (Rankings)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rank INTEGER NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  rating INTEGER NOT NULL,
  category VARCHAR(100), -- Open, Women, Junior, Senior
  trend VARCHAR(50) DEFAULT 'stable', -- up, down, stable
  fide_id VARCHAR(50),
  club VARCHAR(255),
  photo_url VARCHAR(500),
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on players table
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to players
CREATE POLICY "Allow public read access to players"
  ON public.players
  FOR SELECT
  USING (true);

-- Policy: Allow authenticated users (admins) to manage players
CREATE POLICY "Allow authenticated users to manage players"
  ON public.players
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update players"
  ON public.players
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete players"
  ON public.players
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 10. GALLERY TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url VARCHAR(500) NOT NULL,
  title VARCHAR(255),
  caption TEXT,
  tag VARCHAR(100), -- tournament, team, event, training, etc.
  album VARCHAR(255),
  visible BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.gallery ADD COLUMN IF NOT EXISTS storage_path VARCHAR(500);

-- Enable RLS on gallery table
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to visible gallery items
CREATE POLICY "Allow public read access to visible gallery"
  ON public.gallery
  FOR SELECT
  USING (visible = true);

-- Policy: Allow authenticated users (admins) to read all gallery items
CREATE POLICY "Allow authenticated users to read all gallery"
  ON public.gallery
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Allow authenticated users (admins) to manage gallery
CREATE POLICY "Allow authenticated users to manage gallery"
  ON public.gallery
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update gallery"
  ON public.gallery
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete gallery"
  ON public.gallery
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 10.1 IMAGE STORAGE
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public can read site images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admins can upload site images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admins can update site images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admins can delete site images" ON storage.objects;

CREATE POLICY "Public can read site images"
  ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'images');

CREATE POLICY "Authenticated admins can upload site images"
  ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'images');

CREATE POLICY "Authenticated admins can update site images"
  ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'images')
  WITH CHECK (bucket_id = 'images');

CREATE POLICY "Authenticated admins can delete site images"
  ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'images');

-- Enable live updates for the public website when admins change data.
DO $$
DECLARE
  table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['events', 'notices', 'news', 'announcements', 'tournament_results', 'historical_moments', 'journey_moments', 'registrations', 'committee_members', 'players', 'gallery', 'settings']
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_rel pr
      JOIN pg_class c ON c.oid = pr.prrelid
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE pr.prpubid = (SELECT oid FROM pg_publication WHERE pubname = 'supabase_realtime')
        AND n.nspname = 'public'
        AND c.relname = table_name
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', table_name);
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- 11. SETTINGS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  address VARCHAR(500),
  website VARCHAR(500),
  social_facebook VARCHAR(500),
  social_twitter VARCHAR(500),
  social_instagram VARCHAR(500),
  social_youtube VARCHAR(500),
  sponsor_name VARCHAR(255),
  sponsor_photo_url VARCHAR(1000),
  impact_stats JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on settings table
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to settings
CREATE POLICY "Allow public read access to settings"
  ON public.settings
  FOR SELECT
  USING (true);

-- Policy: Allow authenticated users (admins) to manage settings
CREATE POLICY "Allow authenticated users to manage settings"
  ON public.settings
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update settings"
  ON public.settings
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Events indexes
CREATE INDEX idx_events_status ON public.events(status);
CREATE INDEX idx_events_date ON public.events(date);
CREATE INDEX idx_events_category ON public.events(category);

-- Notices indexes
CREATE INDEX idx_notices_date ON public.notices(date);
CREATE INDEX idx_notices_important ON public.notices(important);

-- News indexes
CREATE INDEX idx_news_date ON public.news(date);

-- Announcements indexes
CREATE INDEX idx_announcements_status ON public.announcements(status);
CREATE INDEX idx_announcements_pinned ON public.announcements(pinned);

-- Registrations indexes
CREATE INDEX idx_registrations_event_id ON public.registrations(event_id);
CREATE INDEX idx_registrations_status ON public.registrations(status);
CREATE INDEX idx_registrations_email ON public.registrations(email);

-- Committee members indexes
CREATE INDEX idx_committee_members_name ON public.committee_members(name);

-- Players indexes
CREATE INDEX idx_players_rank ON public.players(rank);
CREATE INDEX idx_players_rating ON public.players(rating);

-- Gallery indexes
CREATE INDEX idx_gallery_visible ON public.gallery(visible);
CREATE INDEX idx_gallery_tag ON public.gallery(tag);

-- ============================================================================
-- SAMPLE DATA (OPTIONAL - Comment out if not needed)
-- ============================================================================

-- Insert sample events
INSERT INTO public.events (title, date, time, location, category, entry_fee, prize_pool, max_participants, status, description, image_url) VALUES
('Dinajpur Championship 2026', '2026-09-15', '09:00:00', 'Dinajpur City Hall', 'Rapid', '৳500', '৳50,000', 128, 'upcoming', 'Annual rapid chess championship', 'https://images.unsplash.com/photo-1560174038-da43ac74f01b?auto=format&fit=crop&w=1200&q=85'),
('Blitz Tournament - Weekend', '2026-09-01', '14:00:00', 'Dinajpur Chess Club', 'Blitz', '৳300', '৳15,000', 64, 'upcoming', 'Fast-paced blitz tournament', 'https://images.unsplash.com/photo-1586165368502-1bad197a6461?auto=format&fit=crop&w=1200&q=85');

-- Insert sample announcements
INSERT INTO public.announcements (title, date, category, content, status, pinned) VALUES
('Welcome to Association of Chess Players, Dinajpur, Bangladesh', '2026-08-29', 'General', 'Welcome to our official chess platform', 'active', true),
('Tournament Registration Open', '2026-08-30', 'Tournament', 'Registration for Dinajpur Championship is now open', 'active', false);

-- Insert sample committee members
INSERT INTO public.committee_members (name, title, bio) VALUES
('মোঃ আরিফ আখতার', 'সভাপতি', 'সভাপতি'),
('মোঃ নাদিম', 'সহ-সভাপতি (১)', 'সহ-সভাপতি (১)'),
('আলী হাসান আহম্মেদ', 'সহ-সভাপতি (২)', 'সহ-সভাপতি (২)'),
('মোঃ আকমল হোসেন', 'সাধারণ সম্পাদক', 'সাধারণ সম্পাদক'),
('সাইফুল আলম রেজা', 'যুগ্ম-সম্পাদক (১)', 'যুগ্ম-সম্পাদক (১)'),
('মোঃ আলী হাসান', 'যুগ্ম-সম্পাদক (২)', 'যুগ্ম-সম্পাদক (২)'),
('এ্যাডঃ মীর আব্দুর রাজ্জাক', 'সাংগঠনিক সম্পাদক', 'সাংগঠনিক সম্পাদক'),
('ফেরদৌস আহমেদ', 'কোষাধ্যক্ষ', 'কোষাধ্যক্ষ'),
('মীর মোক্তার আলী (মুক্তি)', 'প্রচার সম্পাদক', 'প্রচার সম্পাদক'),
('মোস্তাফিজুর রহমান রাজু', 'দপ্তর সম্পাদক', 'দপ্তর সম্পাদক'),
('মোঃ শাহ আলম', 'সদস্য', 'সদস্য'),
('মোঃ লোকমান হোসেন', 'সদস্য', 'সদস্য'),
('নুরুজ্জামান (শাহিন)', 'সদস্য', 'সদস্য'),
('মোঃ নুরুল ইসলাম (তৈয়ব)', 'সদস্য', 'সদস্য'),
('মোঃ লেলিন আজাদ', 'সদস্য', 'সদস্য'),
('মোল্লা শফিক', 'সদস্য', 'সদস্য'),
('বেলাল হোসেন বাবু', 'সদস্য', 'সদস্য');

-- Insert sample players
INSERT INTO public.players (rank, name, rating, category, trend) VALUES
(1, 'Grandmaster Khan', 2450, 'Open', 'up'),
(2, 'IM Ahmed Hassan', 2380, 'Open', 'stable');

-- Insert sample settings
INSERT INTO public.settings (organization_name, email, phone, address, website) VALUES
('Association of Chess Player Bangladesh - Dinajpur Branch', 'admin@dinajpurchess.org', '+880 1XXX XXXXXX', 'Dinajpur, Bangladesh', 'https://dinajpurchess.org');
