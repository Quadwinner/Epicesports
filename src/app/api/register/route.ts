import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, gamertag, primaryGame, bio } = await req.json();

    // Basic validation
    if (!name || !email || !password || !gamertag) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if supabaseAdmin client is available
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Database connection not available' },
        { status: 500 }
      );
    }
    
    // Check if user already exists in players table or player_profiles table
    const { data: existingProfiles } = await supabaseAdmin
      .from('player_profiles')
      .select('email, username')
      .or(`email.eq."${email}",username.eq."${gamertag}"`);
    
    if (existingProfiles && existingProfiles.length > 0) {
      // Check if email exists
      if (existingProfiles.some(profile => profile.email === email)) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }
    
      // Check if username exists
      if (existingProfiles.some(profile => profile.username === gamertag)) {
        return NextResponse.json(
          { error: 'This username is already taken' },
          { status: 409 }
        );
      }
    }
    
    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    
    if (authError) {
      console.error('Error creating user in Supabase Auth:', authError);
      return NextResponse.json(
        { error: `Failed to create user: ${authError.message}` },
        { status: 500 }
      );
    }
    
    if (!authData.user) {
      return NextResponse.json(
        { error: 'Failed to create user account' },
        { status: 500 }
      );
    }

    const userId = authData.user.id;
    const playerId = crypto.randomUUID();
    
    // Create entry in players table first
    const { data: playerData, error: playerError } = await supabaseAdmin
      .from('players')
      .insert([{
        id: playerId,
        user_id: userId,
        username: gamertag,
        display_name: name,
        email,
        total_matches: 0,
        wins: 0,
        losses: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select();
    
    if (playerError) {
      console.error('Error creating player record:', playerError);
      return NextResponse.json(
        { error: `Failed to create player record: ${playerError.message}` },
        { status: 500 }
      );
    }
    
    // Create player profile in player_profiles table
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('player_profiles')
      .insert([{
        id: crypto.randomUUID(),
        user_id: userId,
        player_id: playerId,
        username: gamertag,
        display_name: name,
        email,
        main_game: primaryGame || null,
        bio: bio || '',
        experience_level: 'beginner',
        social_links: '[]',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select();
    
    if (profileError) {
      console.error('Error creating player profile:', profileError);
      return NextResponse.json(
        { error: `Failed to create player profile: ${profileError.message}` },
        { status: 500 }
      );
    }

    // Return success response
    return NextResponse.json(
      { 
        message: 'User registered successfully',
        userId: userId,
        playerId: playerId
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Registration error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'An error occurred during registration';
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
} 