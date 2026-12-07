-- Adds a per-event link for players to join the external tournament.
ALTER TABLE public.events
ADD COLUMN IF NOT EXISTS tournament_link TEXT;
