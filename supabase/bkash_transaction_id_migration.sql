ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS bkash_transaction_id VARCHAR(100);