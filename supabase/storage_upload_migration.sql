-- Run this file alone in Supabase SQL Editor.
-- It is safe to run repeatedly and does not depend on the full schema file.

INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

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
WITH CHECK (bucket_id = 'images' AND public.is_admin());

CREATE POLICY "Authenticated admins can update site images"
ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'images' AND public.is_admin())
WITH CHECK (bucket_id = 'images' AND public.is_admin());

CREATE POLICY "Authenticated admins can delete site images"
ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'images' AND public.is_admin());