import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, gamertag, primaryGame, bio, isOAuthUser } = await req.json();

    console.log('=== Registration Request ===');
    console.log('Email:', email);
    console.log('Gamertag:', gamertag);
    console.log('isOAuthUser:', isOAuthUser);

    // Basic validation
    if (!name || !email || !gamertag) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Password is required only for non-OAuth users
    if (!isOAuthUser && !password) {
      return NextResponse.json(
        { error: 'Password is required for email registration' },
        { status: 400 }
      );
    }

    // Check if supabaseAdmin client is available
    if (!supabaseAdmin) {
      console.error('supabaseAdmin client not available');
      return NextResponse.json(
        { error: 'Database connection not available' },
        { status: 500 }
      );
    }
    
    // Check if user already exists in players table or player_profiles table
    console.log('Checking for existing profiles...');
    const { data: existingProfiles, error: profileCheckError } = await supabaseAdmin
      .from('player_profiles')
      .select('email, username')
      .or(`email.eq."${email}",username.eq."${gamertag}"`);
    
    if (profileCheckError) {
      console.error('Error checking existing profiles:', profileCheckError);
    }
    
    console.log('Existing profiles found:', existingProfiles);
    
    if (existingProfiles && existingProfiles.length > 0) {
      // Check if email exists
      const emailExists = existingProfiles.some(profile => profile.email === email);
      const usernameExists = existingProfiles.some(profile => profile.username === gamertag);
      
      console.log('Email exists:', emailExists);
      console.log('Username exists:', usernameExists);
      
      if (emailExists) {
        console.log('Returning 409 - email already exists');
        return NextResponse.json(
          { error: 'User with this email already exists' },
          { status: 409 }
        );
      }
    
      if (usernameExists) {
        console.log('Returning 409 - username already exists');
        return NextResponse.json(
          { error: 'This username is already taken' },
          { status: 409 }
        );
      }
    }
    
    let userId: string;
    
    if (isOAuthUser) {
      // For OAuth users, try to find existing user by email
      const { data: existingUser } = await supabaseAdmin.auth.admin.listUsers();
      const oauthUser = existingUser.users.find(user => user.email === email);
      
      if (!oauthUser) {
        return NextResponse.json(
          { error: 'OAuth user not found. Please sign in with Google first.' },
          { status: 400 }
        );
      }
      
      userId = oauthUser.id;
    } else {
      // Create user in Supabase Auth for email/password registration
      console.log('Creating user in Supabase Auth...');
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true
      });
      
      if (authError) {
        console.error('Error creating user in Supabase Auth:', authError);
        console.log('Auth error status:', authError.status);
        console.log('Auth error message:', authError.message);
        
        // Handle specific error cases
        if (authError.message?.includes('already been registered') || authError.status === 422) {
          console.log('Returning 409 - Supabase Auth says email already exists');
          return NextResponse.json(
            { error: 'An account with this email already exists' },
            { status: 409 }
          );
        }
        
        return NextResponse.json(
          { error: `Failed to create user: ${authError.message}` },
          { status: 500 }
        );
      }
      
      if (!authData.user) {
        console.error('No user data returned from Supabase Auth');
        return NextResponse.json(
          { error: 'Failed to create user account' },
          { status: 500 }
        );
      }
      
      console.log('User created in Supabase Auth with ID:', authData.user.id);
      userId = authData.user.id;
    }

    const playerId = crypto.randomUUID();
    
    console.log('Creating player record with ID:', playerId);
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
      console.log('Player error code:', playerError.code);
      console.log('Player error details:', playerError.details);
      
      // Check if it's a unique constraint violation
      if (playerError.code === '23505') {
        console.log('Returning 409 - Player record constraint violation');
        return NextResponse.json(
          { error: 'An account with this email or username already exists' },
          { status: 409 }
        );
      }
      
      return NextResponse.json(
        { error: `Failed to create player record: ${playerError.message}` },
        { status: 500 }
      );
    }
    
    console.log('Player record created successfully');
    
    // Create player profile in player_profiles table
    console.log('Creating player profile...');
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
      console.log('Profile error code:', profileError.code);
      console.log('Profile error details:', profileError.details);
      
      // Check if it's a unique constraint violation
      if (profileError.code === '23505') {
        console.log('Returning 409 - Player profile constraint violation');
        return NextResponse.json(
          { error: 'An account with this email or username already exists' },
          { status: 409 }
        );
      }
      
      return NextResponse.json(
        { error: `Failed to create player profile: ${profileError.message}` },
        { status: 500 }
      );
    }
    
    console.log('Player profile created successfully');

    // Return success response
    console.log('Registration completed successfully for user:', email);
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