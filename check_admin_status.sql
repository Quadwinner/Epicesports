-- Check your current user role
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

-- Check user_auth table too
SELECT 
    ua.email,
    ua.user_id,
    pp.username,
    pp.role
FROM user_auth ua
LEFT JOIN player_profiles pp ON ua.user_id = pp.user_id
ORDER BY ua.created_at DESC;

-- If you need to make yourself admin, uncomment and run this:
-- UPDATE player_profiles 
-- SET role = 'admin' 
-- WHERE email = 'your-email@example.com';  -- Replace with your actual email
