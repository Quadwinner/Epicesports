-- Add organizer JSONB column to tournaments table
-- Execute this in your Supabase Dashboard > SQL Editor

-- Add the organizer JSONB column that the code expects
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS organizer JSONB DEFAULT '{"name": "EpicEsports", "verified": false, "contact": "contact@epicesports.com"}'::jsonb;

-- Update existing tournaments to have organizer data from the separate columns
UPDATE public.tournaments 
SET organizer = jsonb_build_object(
    'name', COALESCE(organizer_name, 'EpicEsports'),
    'verified', COALESCE(organizer_verified, false),
    'contact', COALESCE(organizer_contact, 'contact@epicesports.com')
)
WHERE organizer IS NULL OR organizer = '{}'::jsonb;

-- Verify the column was added
SELECT 'organizer column added successfully!' AS result;

-- Show sample organizer data
SELECT id, name, organizer FROM public.tournaments LIMIT 3;
