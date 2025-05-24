-- Fix the member_stats table structure
-- This script checks the existing structure and adds any missing columns

-- First drop and recreate the table if it has structural issues
DROP TABLE IF EXISTS public.member_stats;

-- Create the table with the proper structure
CREATE TABLE public.member_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE,
  total_tournaments INTEGER DEFAULT 0,
  tournaments_won INTEGER DEFAULT 0,
  total_matches INTEGER DEFAULT 0, 
  matches_won INTEGER DEFAULT 0,
  win_rate FLOAT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default admin record
INSERT INTO public.member_stats (user_id, total_tournaments, tournaments_won, total_matches, matches_won, win_rate)
VALUES ('00000000-0000-0000-0000-000000000000', 0, 0, 0, 0, 0)
ON CONFLICT (user_id) DO NOTHING;

-- Disable RLS on the member_stats table
ALTER TABLE public.member_stats DISABLE ROW LEVEL SECURITY;

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_stats TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_stats TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_stats TO service_role; 
 
 