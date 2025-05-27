import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

/**
 * API route for setting up the database
 * This is a development endpoint for initializing required tables
 */
export async function GET(req: NextRequest) {
  // Only allow in development
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'This endpoint is only available in development mode' },
      { status: 403 }
    );
  }

  // Check if supabaseAdmin client is available
  if (!supabaseAdmin) {
    return NextResponse.json(
      { error: 'Supabase admin client not available. Service role key might be missing.' },
      { status: 500 }
    );
  }

  try {
    // First, check if user_profiles table exists
    const { error: checkError } = await supabaseAdmin.from('user_profiles').select('id').limit(1);
    
    let setupRequired = false;
    if (checkError && checkError.code === '42P01') { // relation does not exist
      setupRequired = true;
    }

    // Setup all required tables - even if some exist, this will be IF NOT EXISTS
    const createTableQueries = [
      // Create user_profiles table
      `CREATE TABLE IF NOT EXISTS public.user_profiles (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL UNIQUE,
        username TEXT UNIQUE,
        display_name TEXT,
        email TEXT,
        bio TEXT,
        avatar_url TEXT,
        social_links JSONB DEFAULT '{}'::jsonb,
        game_stats JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );`,
      
      // Create player_profiles table
      `CREATE TABLE IF NOT EXISTS public.player_profiles (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL UNIQUE,
        username TEXT UNIQUE,
        display_name TEXT,
        email TEXT,
        bio TEXT,
        avatar_url TEXT,
        social_links JSONB DEFAULT '{}'::jsonb,
        game_stats JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );`,
      
      // Create member_stats table
      `CREATE TABLE IF NOT EXISTS public.member_stats (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL UNIQUE,
        total_tournaments INTEGER DEFAULT 0,
        tournaments_won INTEGER DEFAULT 0,
        total_matches INTEGER DEFAULT 0,
        matches_won INTEGER DEFAULT 0,
        win_rate FLOAT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );`
    ];
      
    // Try to create all tables
    let tablesCreated = 0;
    
    for (const query of createTableQueries) {
      try {
        // Try direct SQL first if possible
        const { error } = await supabaseAdmin.rpc('exec_sql', { query });
        
        if (!error) {
          tablesCreated++;
          console.log('Created table via RPC method');
          continue;
        }
      } catch (error) {
        console.warn('RPC method failed for creating table, trying alternative method...');
      }
      
      // If the first method fails, try creating via insert
      // This is a more complex alternative that might work in some cases
      if (query.includes('user_profiles')) {
        try {
          const { error } = await supabaseAdmin
            .from('user_profiles')
            .insert({
              user_id: '00000000-0000-0000-0000-000000000000',
              username: 'system_setup',
              display_name: 'System Setup'
            })
            .select();
          
          if (!error || error.code === '23505') { // Success or already exists
            tablesCreated++;
            console.log('Created or verified user_profiles table via insert method');
          }
        } catch (error) {
          console.error('Error creating user_profiles table:', error);
        }
      } else if (query.includes('player_profiles')) {
        try {
          const { error } = await supabaseAdmin
            .from('player_profiles')
            .insert({
              user_id: '00000000-0000-0000-0000-000000000000',
              username: 'admin',
              display_name: 'Admin User',
              email: 'admin@example.com'
            })
            .select();
          
          if (!error || error.code === '23505') { // Success or already exists
            tablesCreated++;
            console.log('Created or verified player_profiles table via insert method');
          }
        } catch (error) {
          console.error('Error creating player_profiles table:', error);
        }
      } else if (query.includes('member_stats')) {
        try {
          const { error } = await supabaseAdmin
            .from('member_stats')
            .insert({
              user_id: '00000000-0000-0000-0000-000000000000',
              total_tournaments: 0,
              tournaments_won: 0
            })
            .select();
          
          if (!error || error.code === '23505') { // Success or already exists
            tablesCreated++;
            console.log('Created or verified member_stats table via insert method');
          }
        } catch (error) {
          console.error('Error creating member_stats table:', error);
        }
      }
    }

    // Fix the missing user_id column in member_stats if it exists but missing the column
    try {
      // First check if the table exists but is missing the user_id column
      const { data, error } = await supabaseAdmin.rpc('exec_sql', {
        query: `
          DO $$
          BEGIN
            IF EXISTS (
              SELECT FROM information_schema.tables 
              WHERE table_name = 'member_stats' AND table_schema = 'public'
            ) AND NOT EXISTS (
              SELECT FROM information_schema.columns 
              WHERE table_name = 'member_stats' AND column_name = 'user_id'
            ) THEN
              -- Add the user_id column
              ALTER TABLE public.member_stats ADD COLUMN user_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000';
              ALTER TABLE public.member_stats ADD CONSTRAINT member_stats_user_id_key UNIQUE (user_id);
              
              -- Insert default record for admin user
              INSERT INTO public.member_stats (user_id, total_tournaments, tournaments_won, total_matches, matches_won, win_rate)
              VALUES ('00000000-0000-0000-0000-000000000000', 0, 0, 0, 0, 0)
              ON CONFLICT (user_id) DO NOTHING;
              
              RAISE NOTICE 'Added missing user_id column to member_stats table';
            END IF;
          END $$;
        `
      });
      if (!error) {
        console.log('Fixed member_stats table structure if needed');
      } else {
        console.error('Error fixing member_stats table:', error);
      }
    } catch (error) {
      console.error('Error running user_id column fix:', error);
    }

    // Check RLS policies and disable them for development
    const disableRlsQueries = [
      "ALTER TABLE IF EXISTS public.user_profiles DISABLE ROW LEVEL SECURITY;",
      "ALTER TABLE IF EXISTS public.player_profiles DISABLE ROW LEVEL SECURITY;",
      "ALTER TABLE IF EXISTS public.players DISABLE ROW LEVEL SECURITY;",
      "ALTER TABLE IF EXISTS public.member_stats DISABLE ROW LEVEL SECURITY;",
      "ALTER TABLE IF EXISTS public.tournaments DISABLE ROW LEVEL SECURITY;",
      "ALTER TABLE IF EXISTS public.tournament_registrations DISABLE ROW LEVEL SECURITY;",
      "ALTER TABLE IF EXISTS public.events DISABLE ROW LEVEL SECURITY;",
      "ALTER TABLE IF EXISTS public.event_registrations DISABLE ROW LEVEL SECURITY;",
      "GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;",
      "GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon;",
      "GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;"
    ];

    let successfulQueries = 0;
    
    for (const query of disableRlsQueries) {
      // Try RPC method first
      try {
        const { error } = await supabaseAdmin.rpc('exec_sql', { query });
        if (!error) {
          successfulQueries++;
          continue;
        }
      } catch (e) {
        // RPC method failed, try another approach
        console.warn('Failed to execute query:', query);
      }
    }

    // Insert default users if they don't exist
    try {
      // Check if admin user exists
      const { data: adminUser } = await supabaseAdmin
        .from('player_profiles')
        .select('id')
        .eq('username', 'admin')
        .single();
      
      if (!adminUser) {
        // Insert admin user
        await supabaseAdmin
          .from('player_profiles')
          .insert({
            user_id: '00000000-0000-0000-0000-000000000000',
            username: 'admin',
            display_name: 'Admin User',
            email: 'admin@example.com'
          });
        
        console.log('Created admin user in player_profiles');
      }
      
      // Check if system user exists
      const { data: systemUser } = await supabaseAdmin
        .from('user_profiles')
        .select('id')
        .eq('username', 'system')
        .single();
      
      if (!systemUser) {
        // Insert system user
        await supabaseAdmin
          .from('user_profiles')
          .insert({
            user_id: '00000000-0000-0000-0000-000000000000',
            username: 'system',
            display_name: 'System User'
          });
        
        console.log('Created system user in user_profiles');
      }
    } catch (error) {
      console.error('Error inserting default users:', error);
    }

    return NextResponse.json({
      success: true,
      message: 'Database setup completed successfully',
      setupRequired,
      tablesCreated,
      queriesExecuted: successfulQueries
    });
  } catch (error) {
    console.error('Database setup error:', error);
    return NextResponse.json(
      { error: 'Failed to setup database', details: error },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    console.log('Setting up database tables...');
    
    if (!supabaseAdmin) {
      return NextResponse.json({ 
        error: 'Admin client not available',
        details: 'Make sure SUPABASE_SERVICE_ROLE_KEY is set in environment variables'
      }, { status: 500 });
    }
    
    // Create tournaments table
    const { error: tournamentsError } = await supabaseAdmin.rpc('create_tournaments_table', {
      sql: `
        -- Create tournaments table
        CREATE TABLE IF NOT EXISTS tournaments (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name TEXT NOT NULL,
          game TEXT NOT NULL,
          game_image TEXT,
          banner_image TEXT,
          start_date TEXT NOT NULL,
          end_date TEXT NOT NULL,
          registration_deadline TEXT NOT NULL,
          prize_pool TEXT NOT NULL,
          team_size INTEGER NOT NULL,
          max_teams INTEGER NOT NULL,
          current_teams INTEGER DEFAULT 0,
          location TEXT,
          status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed')),
          registration_fee INTEGER DEFAULT 0,
          format TEXT,
          description TEXT,
          rules TEXT,
          organizer JSONB DEFAULT '{}'::jsonb,
          prizes JSONB DEFAULT '[]'::jsonb,
          schedule JSONB DEFAULT '[]'::jsonb,
          is_public BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
        );

        -- Enable Row Level Security
        ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;

        -- Create policies for Row Level Security
        -- Allow anyone to read tournaments
        CREATE POLICY IF NOT EXISTS "Allow public read access on tournaments" 
        ON tournaments FOR SELECT 
        USING (true);

        -- Allow authenticated users to create tournaments
        CREATE POLICY IF NOT EXISTS "Allow authenticated users to create tournaments" 
        ON tournaments FOR INSERT 
        WITH CHECK (true);

        -- Allow tournament creators to update their tournaments
        CREATE POLICY IF NOT EXISTS "Allow users to update tournaments" 
        ON tournaments FOR UPDATE 
        USING (true)
        WITH CHECK (true);
      `
    });

    if (tournamentsError) {
      console.error('Error creating tournaments table:', tournamentsError);
      // Try direct SQL execution instead
      const { error: directSqlError } = await supabaseAdmin.from('_sql').select(`
        CREATE TABLE IF NOT EXISTS tournaments (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name TEXT NOT NULL,
          game TEXT NOT NULL,
          game_image TEXT,
          banner_image TEXT,
          start_date TEXT NOT NULL,
          end_date TEXT NOT NULL,
          registration_deadline TEXT NOT NULL,
          prize_pool TEXT NOT NULL,
          team_size INTEGER NOT NULL,
          max_teams INTEGER NOT NULL,
          current_teams INTEGER DEFAULT 0,
          location TEXT,
          status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed')),
          registration_fee INTEGER DEFAULT 0,
          format TEXT,
          description TEXT,
          rules TEXT,
          organizer JSONB DEFAULT '{}'::jsonb,
          prizes JSONB DEFAULT '[]'::jsonb,
          schedule JSONB DEFAULT '[]'::jsonb,
          is_public BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
        );
      `);

      if (directSqlError) {
        return NextResponse.json({ 
          error: 'Failed to create tournaments table',
          rpcError: tournamentsError.message,
          sqlError: directSqlError.message,
          instructions: `Please manually run this SQL in your Supabase SQL Editor:

CREATE TABLE IF NOT EXISTS tournaments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  game TEXT NOT NULL,
  game_image TEXT,
  banner_image TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  registration_deadline TEXT NOT NULL,
  prize_pool TEXT NOT NULL,
  team_size INTEGER NOT NULL,
  max_teams INTEGER NOT NULL,
  current_teams INTEGER DEFAULT 0,
  location TEXT,
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed')),
  registration_fee INTEGER DEFAULT 0,
  format TEXT,
  description TEXT,
  rules TEXT,
  organizer JSONB DEFAULT '{}'::jsonb,
  prizes JSONB DEFAULT '[]'::jsonb,
  schedule JSONB DEFAULT '[]'::jsonb,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY IF NOT EXISTS "Allow public read access on tournaments" 
ON tournaments FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Allow authenticated users to create tournaments" 
ON tournaments FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Allow users to update tournaments" 
ON tournaments FOR UPDATE USING (true) WITH CHECK (true);`
        }, { status: 500 });
      }
    }

    // Test table creation by trying to select from it
    const { data: testSelect, error: testError } = await supabaseAdmin
      .from('tournaments')
      .select('id')
      .limit(1);

    if (testError) {
      return NextResponse.json({ 
        error: 'Table creation verification failed',
        details: testError.message
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Database setup completed successfully',
      tablesCreated: ['tournaments'],
      testResult: 'Table accessible'
    });

  } catch (error) {
    console.error('Database setup error:', error);
    return NextResponse.json({ 
      error: 'Database setup failed', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 