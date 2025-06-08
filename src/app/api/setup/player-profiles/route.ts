import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Supabase admin client not available' },
        { status: 500 }
      );
    }

    // SQL script to create player_profiles table
    const createTableSQL = `
      -- Drop the table if it exists, including any dependent objects like views
      DROP TABLE IF EXISTS public.player_profiles CASCADE;

      -- Create the player profiles table with proper structure
      CREATE TABLE public.player_profiles (
        id uuid not null default extensions.uuid_generate_v4(),
        user_id uuid null, -- Kept as UUID but NULL allowed for development
        username text not null,
        display_name text null,
        bio text null,
        main_game text null,
        country text null,
        state text null,
        city text null,
        birth_date date null,
        avatar_url text null,
        banner_url text null,
        social_links jsonb null default '[]'::jsonb,
        experience_level text null,
        achievements jsonb null default '[]'::jsonb,
        total_tournaments integer null default 0,
        tournaments_won integer null default 0,
        total_matches integer null default 0,
        matches_won integer null default 0,
        created_at timestamp with time zone null default now(),
        updated_at timestamp with time zone null default now(),
        constraint player_profiles_pkey primary key (id),
        constraint player_profiles_username_key unique (username),
        constraint player_profiles_experience_level_check check (
          experience_level is null or (
            experience_level = any (
              array[
                'beginner'::text,
                'intermediate'::text,
                'advanced'::text,
                'professional'::text
              ]
            )
          )
        )
      ) TABLESPACE pg_default;

      -- Enable RLS on the table
      ALTER TABLE public.player_profiles ENABLE ROW LEVEL SECURITY;

      -- Create indexes
      CREATE INDEX IF NOT EXISTS idx_player_profiles_user_id ON public.player_profiles USING btree (user_id) TABLESPACE pg_default;
      CREATE INDEX IF NOT EXISTS idx_player_profiles_username ON public.player_profiles USING btree (username) TABLESPACE pg_default;
      CREATE INDEX IF NOT EXISTS idx_player_profiles_main_game ON public.player_profiles USING btree (main_game) TABLESPACE pg_default;

      -- Allow all operations for development
      CREATE POLICY "Allow all operations for development"
         ON public.player_profiles
         FOR ALL
         USING (true)
         WITH CHECK (true);

      -- Grant permissions to authenticated users
      GRANT SELECT, INSERT, UPDATE, DELETE ON public.player_profiles TO authenticated;
      GRANT USAGE ON SCHEMA public TO authenticated;
    `;

    // Since we can't execute raw SQL via API, let's try to create the table using individual operations
    // First check if the table already exists
    const { data: existingTable, error: checkError } = await supabaseAdmin
      .from('player_profiles')
      .select('id')
      .limit(1);

    if (!checkError) {
      return NextResponse.json({
        message: 'Player profiles table already exists',
        tableCreated: false,
        testDataInserted: false
      });
    }

    // If table doesn't exist (error means table not found), we need to create it manually
    // Since we can't execute DDL via API, return instructions for manual setup
    return NextResponse.json({
      error: 'Table creation requires manual setup',
      message: 'Please execute the SQL script manually in Supabase Dashboard',
      instructions: [
        '1. Go to your Supabase Dashboard',
        '2. Navigate to SQL Editor',
        '3. Copy and paste the SQL script from the response',
        '4. Execute the script'
      ],
      sql: createTableSQL
    }, { status: 400 });

    // This code is unreachable due to the return statement above, 
    // but keeping for reference if manual table creation is completed

  } catch (error: any) {
    console.error('Error in setup endpoint:', error);
    return NextResponse.json(
      { 
        error: 'Setup failed',
        message: error.message,
        details: error.details || 'Unknown error'
      },
      { status: 500 }
    );
  }
} 