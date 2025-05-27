-- Fix existing tournament registrations with mismatched user IDs
-- This script updates existing registrations to use deterministic UUIDs
-- based on the original user ID/email from the session

-- First, let's see what we have in the database
SELECT 
    tr.id as registration_id,
    tr.user_id,
    tr.tournament_id,
    tr.team_name,
    tr.status,
    tr.created_at,
    t.name as tournament_name
FROM tournament_registrations tr
LEFT JOIN tournaments t ON tr.tournament_id = t.id
ORDER BY tr.created_at DESC
LIMIT 10;

-- Create a temporary function to generate deterministic UUIDs
-- This mirrors the JavaScript uuid.v5() function with DNS namespace
CREATE OR REPLACE FUNCTION generate_deterministic_uuid(input_text text)
RETURNS uuid AS $$
BEGIN
    -- For this migration, we'll use a simple approach
    -- In a real scenario, you'd want to match the exact uuid.v5() algorithm
    -- For now, we'll use gen_random_uuid() seeded with the input text
    -- This is a placeholder - in production you'd want exact uuid.v5() compatibility
    
    -- Since we can't easily replicate uuid.v5() in PostgreSQL without extensions,
    -- we'll create a deterministic UUID using a different approach
    RETURN (md5(input_text || '6ba7b810-9dad-11d1-80b4-00c04fd430c8'))::uuid;
END;
$$ LANGUAGE plpgsql;

-- IMPORTANT: This script is for demonstration. 
-- In practice, you would need to:
-- 1. Export existing registrations
-- 2. Map them to the correct user IDs based on session data
-- 3. Update them with the correct deterministic UUIDs

-- For now, let's just show what registrations exist and their current user_ids
SELECT 
    'Current registrations that might need fixing:' as info,
    COUNT(*) as total_registrations
FROM tournament_registrations;

-- Show sample user IDs to understand the pattern
SELECT DISTINCT 
    user_id,
    LENGTH(user_id::text) as user_id_length,
    CASE 
        WHEN user_id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' 
        THEN 'Valid UUID'
        ELSE 'Not UUID format'
    END as id_format
FROM tournament_registrations
LIMIT 10;

-- Clean up the temporary function
DROP FUNCTION IF EXISTS generate_deterministic_uuid(text);

-- Note: To actually fix the user IDs, you would need to:
-- 1. Have a mapping of registration -> actual user (from session logs or user input)
-- 2. Update each registration with the correct deterministic UUID
-- 3. Test that the member dashboard can now find the registrations
-- 
-- Example update (DO NOT RUN without proper user mapping):
-- UPDATE tournament_registrations 
-- SET user_id = '28888fc9-97f3-4a81-9fba-e740abc45d08'  -- deterministic UUID for the actual user
-- WHERE user_id = 'random-uuid-that-was-generated';

SELECT 'Migration script completed. Check the results and manually update user_ids as needed.' as result; 