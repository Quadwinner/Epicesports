-- Create user_auth table for fallback authentication
-- Execute this SQL in your Supabase Dashboard > SQL Editor

-- Create user_auth table for storing password hashes for fallback users
CREATE TABLE IF NOT EXISTS public.user_auth (
    id uuid not null default uuid_generate_v4(),
    email text not null unique,
    password_hash text not null,
    user_id text not null,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    constraint user_auth_pkey primary key (id)
);

-- Enable RLS on user_auth table
ALTER TABLE public.user_auth ENABLE ROW LEVEL SECURITY;

-- Create permissive policy for development
DROP POLICY IF EXISTS "Allow all operations on user_auth" ON public.user_auth;
CREATE POLICY "Allow all operations on user_auth"
    ON public.user_auth
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- Grant permissions
GRANT ALL ON public.user_auth TO authenticated;
GRANT ALL ON public.user_auth TO anon;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_auth_email ON public.user_auth(email);
CREATE INDEX IF NOT EXISTS idx_user_auth_user_id ON public.user_auth(user_id);

SELECT 'User authentication table setup completed successfully!' AS result;
