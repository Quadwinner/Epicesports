-- Simple script to add missing columns to tournaments table
-- Execute this SQL in your Supabase Dashboard > SQL Editor

-- Add missing columns to tournaments table
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS banner_image TEXT;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS game_image TEXT;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS organizer_name TEXT DEFAULT 'EpicEsports';
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS organizer_verified BOOLEAN DEFAULT false;

-- Update existing tournaments to have default values
UPDATE public.tournaments 
SET 
    banner_image = COALESCE(banner_image, '/images/tournaments-bg.jpg'),
    game_image = COALESCE(game_image, '/images/tournaments-bg.jpg'),
    organizer_name = COALESCE(organizer_name, 'EpicEsports'),
    organizer_verified = COALESCE(organizer_verified, false)
WHERE banner_image IS NULL 
   OR game_image IS NULL 
   OR organizer_name IS NULL 
   OR organizer_verified IS NULL;

SELECT 'Tournament columns added successfully!' AS result;
