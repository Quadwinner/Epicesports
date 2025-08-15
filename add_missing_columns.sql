-- Add all remaining missing columns to tournaments table
-- Execute this in your Supabase Dashboard > SQL Editor

-- Add prizes JSONB column
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS prizes JSONB DEFAULT '[]'::jsonb;

-- Add schedule JSONB column  
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS schedule JSONB DEFAULT '{}'::jsonb;

-- Add any other missing columns that might be referenced
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS current_teams INTEGER DEFAULT 0;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS team_size INTEGER DEFAULT 1;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS max_teams INTEGER DEFAULT 16;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS registration_fee INTEGER DEFAULT 0;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS rules TEXT DEFAULT 'Standard tournament rules apply';
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS location TEXT DEFAULT 'Online';

-- Update existing tournaments to have default values
UPDATE public.tournaments 
SET 
    prizes = COALESCE(prizes, '[]'::jsonb),
    schedule = COALESCE(schedule, '{}'::jsonb),
    current_teams = COALESCE(current_teams, 0),
    team_size = COALESCE(team_size, 1),
    max_teams = COALESCE(max_teams, 16),
    registration_fee = COALESCE(registration_fee, 0),
    is_public = COALESCE(is_public, true),
    rules = COALESCE(rules, 'Standard tournament rules apply'),
    location = COALESCE(location, 'Online')
WHERE prizes IS NULL 
   OR schedule IS NULL
   OR current_teams IS NULL
   OR team_size IS NULL
   OR max_teams IS NULL
   OR registration_fee IS NULL
   OR is_public IS NULL
   OR rules IS NULL
   OR location IS NULL;

-- Verify all columns are present
SELECT 'All missing columns added successfully!' AS result;

-- Show final schema
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'tournaments' 
AND table_schema = 'public'
ORDER BY ordinal_position;
