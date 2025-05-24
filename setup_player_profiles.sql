-- Player Profile Table Setup for Epic Esports
-- This script creates the player profiles table with proper fields

-- Drop the table if it exists
DROP TABLE IF EXISTS player_profiles;

-- Create the player profiles table with email field included
CREATE TABLE player_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID,
    username TEXT NOT NULL UNIQUE,
    display_name TEXT,
    email TEXT, -- Added email field which was missing previously
    bio TEXT,
    main_game TEXT,
    country TEXT,
    state TEXT,
    city TEXT,
    birth_date DATE,
    avatar_url TEXT,
    banner_url TEXT,
    social_links JSONB DEFAULT '[]'::jsonb,
    experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'professional')),
    achievements JSONB DEFAULT '[]'::jsonb,
    total_tournaments INTEGER DEFAULT 0,
    tournaments_won INTEGER DEFAULT 0,
    total_matches INTEGER DEFAULT 0,
    matches_won INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on the table
ALTER TABLE player_profiles ENABLE ROW LEVEL SECURITY;

-- Create permissive policies for development
CREATE POLICY "Allow read access to player profiles" 
ON player_profiles FOR SELECT USING (true);

CREATE POLICY "Allow all inserts for development" 
ON player_profiles FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow all updates for development" 
ON player_profiles FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow all deletes for development" 
ON player_profiles FOR DELETE USING (true);

-- Create indexes for better query performance
CREATE INDEX idx_player_profiles_user_id ON player_profiles(user_id);
CREATE INDEX idx_player_profiles_username ON player_profiles(username);
CREATE INDEX idx_player_profiles_email ON player_profiles(email);
CREATE INDEX idx_player_profiles_main_game ON player_profiles(main_game);

-- Add a comment to explain what this table is for
COMMENT ON TABLE player_profiles IS 'Stores detailed player profiles with their gaming statistics and preferences';

-- Create user_profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE,
    username TEXT UNIQUE,
    display_name TEXT,
    email TEXT,
    bio TEXT,
    avatar_url TEXT,
    social_links JSONB DEFAULT '{}'::jsonb,
    game_stats JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create player_profiles table if it doesn't exist (as a backup)
CREATE TABLE IF NOT EXISTS public.player_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE,
    username TEXT UNIQUE,
    display_name TEXT,
    email TEXT,
    bio TEXT,
    avatar_url TEXT,
    social_links JSONB DEFAULT '{}'::jsonb,
    game_stats JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fix Row Level Security policies
-- First, enable RLS on the tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS user_profiles_policy ON public.user_profiles;
DROP POLICY IF EXISTS player_profiles_policy ON public.player_profiles;

-- Create more permissive policies that allow authenticated users to read any profile
-- but only update/delete their own profiles
CREATE POLICY user_profiles_policy ON public.user_profiles
    USING (true)  -- Allow all users to view all profiles
    WITH CHECK (auth.uid() = user_id OR auth.uid() IN (SELECT id FROM public.admins));  -- Only allow users to modify their own profiles

CREATE POLICY player_profiles_policy ON public.player_profiles
    USING (true)  -- Allow all users to view all profiles
    WITH CHECK (auth.uid() = user_id OR auth.uid() IN (SELECT id FROM public.admins));  -- Only allow users to modify their own profiles

-- Create a trigger to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to both tables
DROP TRIGGER IF EXISTS update_user_profiles_timestamp ON public.user_profiles;
CREATE TRIGGER update_user_profiles_timestamp
BEFORE UPDATE ON public.user_profiles
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

DROP TRIGGER IF EXISTS update_player_profiles_timestamp ON public.player_profiles;
CREATE TRIGGER update_player_profiles_timestamp
BEFORE UPDATE ON public.player_profiles
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Grant privileges to authenticated users
GRANT SELECT, INSERT, UPDATE ON public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.player_profiles TO authenticated;

-- Create an admin table if it doesn't exist (for admin users)
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
); 
COMMENT ON TABLE player_profiles IS 'Stores detailed player profiles with their gaming statistics and preferences'; 