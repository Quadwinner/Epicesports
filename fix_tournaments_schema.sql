-- Fix tournaments table schema - Add missing banner_image column
-- Execute this SQL in your Supabase Dashboard > SQL Editor

-- Add banner_image column to tournaments table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name='tournaments' 
        AND column_name='banner_image'
        AND table_schema='public'
    ) THEN
        ALTER TABLE public.tournaments ADD COLUMN banner_image TEXT;
        RAISE NOTICE 'Added banner_image column to tournaments table';
    ELSE
        RAISE NOTICE 'banner_image column already exists in tournaments table';
    END IF;
END $$;

-- Also add other potentially missing columns that might be referenced
DO $$ 
BEGIN
    -- Add game_image column if missing
    IF NOT EXISTS (
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name='tournaments' 
        AND column_name='game_image'
        AND table_schema='public'
    ) THEN
        ALTER TABLE public.tournaments ADD COLUMN game_image TEXT;
        RAISE NOTICE 'Added game_image column to tournaments table';
    END IF;

    -- Add organizer_name column if missing
    IF NOT EXISTS (
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name='tournaments' 
        AND column_name='organizer_name'
        AND table_schema='public'
    ) THEN
        ALTER TABLE public.tournaments ADD COLUMN organizer_name TEXT DEFAULT 'EpicEsports';
        RAISE NOTICE 'Added organizer_name column to tournaments table';
    END IF;

    -- Add organizer_verified column if missing
    IF NOT EXISTS (
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name='tournaments' 
        AND column_name='organizer_verified'
        AND table_schema='public'
    ) THEN
        ALTER TABLE public.tournaments ADD COLUMN organizer_verified BOOLEAN DEFAULT false;
        RAISE NOTICE 'Added organizer_verified column to tournaments table';
    END IF;
END $$;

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

SELECT 'Tournaments table schema fixed successfully!' AS result;
