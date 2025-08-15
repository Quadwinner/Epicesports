-- Fix registrations table - Add missing columns
-- Execute this SQL in your Supabase Dashboard > SQL Editor

-- Add missing columns to registrations table
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS transaction_id TEXT;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS payment_details JSONB;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS is_checked_in BOOLEAN DEFAULT false;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS check_in_time TIMESTAMP WITH TIME ZONE;

-- Update existing registrations to have default values where needed
UPDATE public.registrations
SET
    is_checked_in = COALESCE(is_checked_in, false)
WHERE is_checked_in IS NULL;

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS registrations_transaction_id_idx ON public.registrations(transaction_id);

SELECT 'Registrations table columns fixed successfully!' AS result;

