-- Run once in the Supabase SQL Editor.
-- Admins must be assigned server-side as app_metadata.role = 'admin'.
-- In SQL Editor: UPDATE auth.users SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb WHERE email = 'admin@example.com';

BEGIN;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

DO $$
DECLARE
  policy_record record;
  table_name text;
BEGIN
  FOR policy_record IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON %I.%I',
      policy_record.policyname,
      policy_record.schemaname,
      policy_record.tablename
    );
  END LOOP;

  FOREACH table_name IN ARRAY ARRAY[
    'events','notices','news','announcements','tournament_results',
    'historical_moments','journey_moments','hall_of_fame',
    'committee_members','players','gallery','settings'
  ]
  LOOP
    IF to_regclass(format('public.%I', table_name)) IS NOT NULL THEN
      EXECUTE format(
        'CREATE POLICY "Public read %I" ON public.%I FOR SELECT TO anon, authenticated USING (true)',
        table_name, table_name
      );
      EXECUTE format(
        'CREATE POLICY "Admin insert %I" ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_admin())',
        table_name, table_name
      );
      EXECUTE format(
        'CREATE POLICY "Admin update %I" ON public.%I FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())',
        table_name, table_name
      );
      EXECUTE format(
        'CREATE POLICY "Admin delete %I" ON public.%I FOR DELETE TO authenticated USING (public.is_admin())',
        table_name, table_name
      );
    END IF;
  END LOOP;
END $$;

ALTER TABLE IF EXISTS public.registrations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read access to approved registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow authenticated users to read all registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow public to create registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow authenticated users to manage registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow authenticated users to delete registrations" ON public.registrations;

CREATE POLICY "Admins read registrations"
  ON public.registrations FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY "Public create pending registrations"
  ON public.registrations FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND payment_status = 'pending'
  );

CREATE POLICY "Admins update registrations"
  ON public.registrations FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin() AND status IN ('pending', 'approved', 'rejected'));

CREATE POLICY "Admins delete registrations"
  ON public.registrations FOR DELETE TO authenticated
  USING (public.is_admin());

ALTER TABLE IF EXISTS public.contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public insert contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Allow authenticated users read contact messages" ON public.contact_messages;

CREATE POLICY "Public submit contact messages"
  ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins read contact messages"
  ON public.contact_messages FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins update contact messages"
  ON public.contact_messages FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins delete contact messages"
  ON public.contact_messages FOR DELETE TO authenticated
  USING (public.is_admin());

DO $$
BEGIN
  IF to_regclass('storage.objects') IS NOT NULL THEN
    DROP POLICY IF EXISTS "Public can read site images" ON storage.objects;
    DROP POLICY IF EXISTS "Authenticated admins can upload site images" ON storage.objects;
    DROP POLICY IF EXISTS "Authenticated admins can update site images" ON storage.objects;
    DROP POLICY IF EXISTS "Authenticated admins can delete site images" ON storage.objects;

    CREATE POLICY "Public can read site images"
      ON storage.objects FOR SELECT TO public
      USING (bucket_id = 'images');

    CREATE POLICY "Admin upload site images"
      ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'images' AND public.is_admin());

    CREATE POLICY "Admin update site images"
      ON storage.objects FOR UPDATE TO authenticated
      USING (bucket_id = 'images' AND public.is_admin())
      WITH CHECK (bucket_id = 'images' AND public.is_admin());

    CREATE POLICY "Admin delete site images"
      ON storage.objects FOR DELETE TO authenticated
      USING (bucket_id = 'images' AND public.is_admin());
  END IF;
END $$;

COMMIT;
