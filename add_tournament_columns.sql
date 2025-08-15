-- Simple script to add missing columns to tournaments table
-- Execute this SQL in your Supabase Dashboard > SQL Editor

-- Add missing columns to tournaments table
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS banner_image TEXT;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS game_image TEXT;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS organizer_name TEXT DEFAULT 'EpicEsports';
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS organizer_verified BOOLEAN DEFAULT false;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS organizer_contact TEXT;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS current_teams INTEGER DEFAULT 0;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS registration_fee INTEGER DEFAULT 0;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS format TEXT DEFAULT 'single-elimination';
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS location TEXT DEFAULT 'Online';
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS rules TEXT;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS prize_pool TEXT;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS team_size INTEGER DEFAULT 1;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS max_teams INTEGER DEFAULT 16;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS start_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS end_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS registration_deadline TIMESTAMP WITH TIME ZONE;

-- Update existing tournaments to have default values
UPDATE public.tournaments 
SET 
    banner_image = COALESCE(banner_image, '/images/tournaments-bg.jpg'),
    game_image = COALESCE(game_image, '/images/tournaments-bg.jpg'),
    organizer_name = COALESCE(organizer_name, 'EpicEsports'),
    organizer_verified = COALESCE(organizer_verified, false),
    organizer_contact = COALESCE(organizer_contact, 'contact@epicesports.com'),
    current_teams = COALESCE(current_teams, 0),
    registration_fee = COALESCE(registration_fee, 0),
    is_public = COALESCE(is_public, true),
    format = COALESCE(format, 'single-elimination'),
    location = COALESCE(location, 'Online'),
    description = COALESCE(description, 'Tournament description'),
    rules = COALESCE(rules, 'Standard tournament rules apply'),
    prize_pool = COALESCE(prize_pool, '0'),
    team_size = COALESCE(team_size, 1),
    max_teams = COALESCE(max_teams, 16)
WHERE banner_image IS NULL 
   OR game_image IS NULL 
   OR organizer_name IS NULL 
   OR organizer_verified IS NULL
   OR organizer_contact IS NULL
   OR current_teams IS NULL
   OR registration_fee IS NULL
   OR is_public IS NULL
   OR format IS NULL
   OR location IS NULL
   OR description IS NULL
   OR rules IS NULL
   OR prize_pool IS NULL
   OR team_size IS NULL
   OR max_teams IS NULL;

SELECT 'Tournament columns added successfully!' AS result;
