    -- Check current tournaments table schema
    -- Execute this in your Supabase Dashboard > SQL Editor

    SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
    FROM information_schema.columns 
    WHERE table_name = 'tournaments' 
    AND table_schema = 'public'
    ORDER BY ordinal_position;
