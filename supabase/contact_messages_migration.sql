-- Run this file alone in Supabase SQL Editor.
-- Do not rerun the full schema.sql for this change.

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

CREATE POLICY "Public can send contact messages"
ON public.contact_messages
FOR INSERT TO public
WITH CHECK (true);

CREATE POLICY "Authenticated admins can read contact messages"
ON public.contact_messages
FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Authenticated admins can update contact messages"
ON public.contact_messages
FOR UPDATE TO authenticated
USING (true)
WITH CHECK (true);
