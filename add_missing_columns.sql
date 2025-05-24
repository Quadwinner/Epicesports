-- Add missing columns to tournaments table
ALTER TABLE tournaments 
ADD COLUMN IF NOT EXISTS current_teams INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS registration_fee DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS banner_image TEXT,
ADD COLUMN IF NOT EXISTS organizer JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS prizes JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS schedule JSONB DEFAULT '[]'::jsonb;

-- Update any existing tournaments
UPDATE tournaments
SET banner_image = game_image
WHERE banner_image IS NULL AND game_image IS NOT NULL;

-- Add sample organizer data to existing tournaments
UPDATE tournaments
SET organizer = '{"name": "Platform Admin", "verified": true, "contact": "admin@example.com"}'::jsonb
WHERE organizer IS NULL OR organizer = '{}'::jsonb;

-- Add missing columns to events table
ALTER TABLE events
ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS banner_image TEXT,
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS time TEXT, 
ADD COLUMN IF NOT EXISTS highlights JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS faqs JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS schedule JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS ticket_price DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS vip_ticket_price DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS organizer JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS registration_fee DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS prizes JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;

-- Map name to title if title is NULL
UPDATE events
SET title = name
WHERE title IS NULL AND name IS NOT NULL;

-- Map image_url to banner_image if banner_image is NULL
UPDATE events
SET banner_image = image_url
WHERE banner_image IS NULL AND image_url IS NOT NULL;

-- Confirm the changes
SELECT 
  table_name, 
  column_name, 
  data_type 
FROM 
  information_schema.columns 
WHERE 
  table_name IN ('tournaments', 'events')
ORDER BY 
  table_name,
  ordinal_position;

-- Add missing user_id column to member_stats table if needed
-- This fixes the "column member_stats.user_id does not exist" error

-- First check if the column exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.columns 
    WHERE table_name = 'member_stats' AND column_name = 'user_id'
  ) THEN
    -- Add the user_id column
    ALTER TABLE public.member_stats ADD COLUMN user_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000';
    ALTER TABLE public.member_stats ADD CONSTRAINT member_stats_user_id_key UNIQUE (user_id);

    -- Insert default record for admin user
    INSERT INTO public.member_stats (user_id, total_tournaments, tournaments_won, total_matches, matches_won, win_rate)
    VALUES ('00000000-0000-0000-0000-000000000000', 0, 0, 0, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
END $$; 
  ordinal_position; 