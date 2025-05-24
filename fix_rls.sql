-- This script fixes row-level security policy issues and creates required tables
-- Run this in the Supabase SQL Editor

-- Create the user_profiles table if it doesn't exist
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

-- Create player_profiles table if it doesn't exist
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

-- OPTION 1: Disable RLS on the tables (less secure but easier for development)
ALTER TABLE public.user_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.players DISABLE ROW LEVEL SECURITY;

-- OPTION 2: Create more permissive RLS policies if you want to keep RLS enabled
-- Uncomment these lines if you prefer this approach instead of disabling RLS

-- For user_profiles
-- DROP POLICY IF EXISTS user_profiles_select_policy ON public.user_profiles;
-- DROP POLICY IF EXISTS user_profiles_insert_policy ON public.user_profiles;
-- DROP POLICY IF EXISTS user_profiles_update_policy ON public.user_profiles;
-- 
-- CREATE POLICY user_profiles_select_policy ON public.user_profiles
--     FOR SELECT USING (true); -- Anyone can read all profiles
-- 
-- CREATE POLICY user_profiles_insert_policy ON public.user_profiles
--     FOR INSERT WITH CHECK (true); -- Anyone can insert (needed for signup)
-- 
-- CREATE POLICY user_profiles_update_policy ON public.user_profiles
--     FOR UPDATE USING (auth.uid() = user_id OR auth.role() = 'service_role');

-- For player_profiles
-- DROP POLICY IF EXISTS player_profiles_select_policy ON public.player_profiles;
-- DROP POLICY IF EXISTS player_profiles_insert_policy ON public.player_profiles;
-- DROP POLICY IF EXISTS player_profiles_update_policy ON public.player_profiles;
-- 
-- CREATE POLICY player_profiles_select_policy ON public.player_profiles
--     FOR SELECT USING (true); -- Anyone can read all profiles
-- 
-- CREATE POLICY player_profiles_insert_policy ON public.player_profiles
--     FOR INSERT WITH CHECK (true); -- Anyone can insert (needed for signup)
-- 
-- CREATE POLICY player_profiles_update_policy ON public.player_profiles
--     FOR UPDATE USING (auth.uid() = user_id OR auth.role() = 'service_role');

-- Grant appropriate permissions
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO anon;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO service_role;

-- Add system user for admin operations
INSERT INTO public.user_profiles (user_id, username, display_name)
VALUES ('00000000-0000-0000-0000-000000000000', 'system', 'System User')
ON CONFLICT (user_id) DO NOTHING;

-- Insert a default admin user profileINSERT INTO public.player_profiles (user_id, username, display_name, email)VALUES ('00000000-0000-0000-0000-000000000000', 'admin', 'Admin User', 'admin@example.com')ON CONFLICT (user_id) DO NOTHING; 
-- Insert a default admin user profile
INSERT INTO public.player_profiles (user_id, username, display_name)
VALUES ('00000000-0000-0000-0000-000000000000', 'admin', 'Admin User')
ON CONFLICT (user_id) DO NOTHING; 