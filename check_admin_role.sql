-- Check current users and their roles
SELECT 
    id,
    username,
    display_name,
    email,
    role,
    created_at
FROM player_profiles 
ORDER BY created_at DESC 
LIMIT 10;

-- Check user_auth table for your email
SELECT 
    ua.email,
    ua.user_id,
    pp.username,
    pp.display_name,
    pp.role
FROM user_auth ua
LEFT JOIN player_profiles pp ON ua.user_id = pp.user_id
WHERE ua.email LIKE '%shubham%' OR pp.username LIKE '%shubham%'
ORDER BY ua.created_at DESC;

-- If you need to make yourself admin, run this (replace with your actual email):
-- UPDATE player_profiles 
-- SET role = 'admin' 
-- WHERE email = 'your-email@example.com' OR username = 'your-username';

-- Or if you registered via the fallback auth:
-- UPDATE player_profiles 
-- SET role = 'admin' 
-- WHERE user_id IN (
--     SELECT user_id FROM user_auth WHERE email = 'your-email@example.com'
-- );
