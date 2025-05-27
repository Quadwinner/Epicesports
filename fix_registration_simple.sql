-- Simple fix for the tournament registration with null user_id
-- Based on debug logs, we know the user should be: 28888fc9-97f3-4a81-9fba-e740abc45d08

-- First, check current registrations
SELECT 
    id as registration_id,
    user_id,
    tournament_id,
    team_name,
    status,
    created_at
FROM tournament_registrations
WHERE user_id IS NULL
ORDER BY created_at DESC;

-- Update the registration with null user_id to the correct user_id
UPDATE tournament_registrations 
SET user_id = '28888fc9-97f3-4a81-9fba-e740abc45d08'
WHERE user_id IS NULL
AND tournament_id = '5fa60ef0-9b08-4082-9950-7323b53c9bda';

-- Verify the fix
SELECT 
    'After fix - registrations for user:' as info,
    id as registration_id,
    user_id,
    tournament_id,
    team_name,
    status,
    created_at
FROM tournament_registrations
WHERE user_id = '28888fc9-97f3-4a81-9fba-e740abc45d08'; 