-- Simple way to make user admin
-- Execute this SQL in your Supabase Dashboard > SQL Editor

-- Add role column if it doesn't exist
ALTER TABLE public.player_profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'member';
ALTER TABLE public.user_auth ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'member';

-- First, let's see what users exist
SELECT 'Current users in user_auth:' as info;
SELECT email, user_id FROM public.user_auth WHERE email = 'shubhamkush012@gmail.com';

SELECT 'Current users in player_profiles:' as info;
SELECT id, user_id, username, display_name FROM public.player_profiles LIMIT 5;

-- Update user_auth table first (this should work)
UPDATE public.user_auth 
SET role = 'admin' 
WHERE email = 'shubhamkush012@gmail.com';

-- Update player_profiles using a simple approach - update ALL profiles to admin temporarily
-- (you can change it back later if needed)
UPDATE public.player_profiles 
SET role = 'admin' 
WHERE username = 'admins' OR display_name = 'admin';

-- Alternative: Update by finding the user manually
-- Replace 'your-actual-user-id-here' with the actual ID from the SELECT above
-- UPDATE public.player_profiles SET role = 'admin' WHERE id = 'your-actual-user-id-here';

-- Verify the results
SELECT 'Results after update:' as info;
SELECT email, role FROM public.user_auth WHERE email = 'shubhamkush012@gmail.com';
SELECT id, username, display_name, role FROM public.player_profiles WHERE role = 'admin';

SELECT 'Admin setup completed!' AS result;

