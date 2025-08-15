-- Manual admin setup (100% safe, no type casting)
-- Execute this SQL in your Supabase Dashboard > SQL Editor

-- Step 1: Add role columns
ALTER TABLE public.player_profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'member';
ALTER TABLE public.user_auth ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'member';

-- Step 2: Make user admin in user_auth (always works)
UPDATE public.user_auth 
SET role = 'admin' 
WHERE email = 'shubhamkush012@gmail.com';

-- Step 3: Show your user data so you can copy the ID
SELECT 
    'COPY THIS ID:' as instruction,
    user_id,
    email
FROM public.user_auth 
WHERE email = 'shubhamkush012@gmail.com';

-- Step 4: Show player profiles to find your profile
SELECT 
    'Your profiles:' as info,
    id,
    user_id,
    username,
    display_name
FROM public.player_profiles;

-- Step 5: Manual update command (you'll need to copy the user_id from step 3)
-- UNCOMMENT AND REPLACE 'YOUR-USER-ID-HERE' with the actual user_id from step 3:
-- UPDATE public.player_profiles SET role = 'admin' WHERE user_id = 'YOUR-USER-ID-HERE';

-- Alternative: Update by username if you know it
UPDATE public.player_profiles 
SET role = 'admin' 
WHERE username = 'admins';

-- Verify
SELECT 'Results:' as check, id, username, display_name, role 
FROM public.player_profiles 
WHERE role = 'admin';

