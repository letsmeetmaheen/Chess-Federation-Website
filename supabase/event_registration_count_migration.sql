-- Run once in Supabase SQL Editor to keep event participant counts in sync.
BEGIN;

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS registered_count INTEGER NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.sync_event_registered_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.event_id IS NOT NULL AND NEW.status = 'approved' THEN
      UPDATE public.events
      SET registered_count = COALESCE(registered_count, 0) + 1
      WHERE id = NEW.event_id;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.event_id IS NOT NULL AND OLD.status = 'approved' THEN
      UPDATE public.events
      SET registered_count = GREATEST(COALESCE(registered_count, 0) - 1, 0)
      WHERE id = OLD.event_id;
    END IF;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.event_id IS DISTINCT FROM NEW.event_id THEN
      IF OLD.event_id IS NOT NULL AND OLD.status = 'approved' THEN
        UPDATE public.events
        SET registered_count = GREATEST(COALESCE(registered_count, 0) - 1, 0)
        WHERE id = OLD.event_id;
      END IF;
      IF NEW.event_id IS NOT NULL AND NEW.status = 'approved' THEN
        UPDATE public.events
        SET registered_count = COALESCE(registered_count, 0) + 1
        WHERE id = NEW.event_id;
      END IF;
    ELSIF OLD.status IS DISTINCT FROM NEW.status THEN
      IF OLD.status = 'approved' AND NEW.status IS DISTINCT FROM 'approved' AND NEW.event_id IS NOT NULL THEN
        UPDATE public.events
        SET registered_count = GREATEST(COALESCE(registered_count, 0) - 1, 0)
        WHERE id = NEW.event_id;
      ELSIF OLD.status IS DISTINCT FROM 'approved' AND NEW.status = 'approved' AND NEW.event_id IS NOT NULL THEN
        UPDATE public.events
        SET registered_count = COALESCE(registered_count, 0) + 1
        WHERE id = NEW.event_id;
      END IF;
    END IF;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$;

LOCK TABLE public.registrations IN SHARE ROW EXCLUSIVE MODE;

UPDATE public.events AS event
SET registered_count = (
  SELECT COUNT(*)::INTEGER
  FROM public.registrations AS registration
  WHERE registration.event_id = event.id
    AND registration.status = 'approved'
);

DROP TRIGGER IF EXISTS registrations_sync_event_count ON public.registrations;
CREATE TRIGGER registrations_sync_event_count
AFTER INSERT OR UPDATE OR DELETE ON public.registrations
FOR EACH ROW EXECUTE FUNCTION public.sync_event_registered_count();

COMMIT;
