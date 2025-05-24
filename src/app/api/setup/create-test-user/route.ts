import { NextRequest, NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    if (process.env.NODE_ENV !== 'development') {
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
    
    // Create a test user in Supabase Auth
    const testEmail = 'test@example.com';
    const testPassword = 'Test123!';
    
    // Check if user already exists in auth
    const { data: authUser } = await supabaseAdmin.auth.admin.listUsers();
    const existingAuthUser = authUser?.users.find(user => user.email === testEmail);
    
    let userId = existingAuthUser?.id;
    
    // If user doesn't exist in auth, create one
    if (!userId) {
      // Create a new user in Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: testEmail,
        password: testPassword,
      });
      
      if (error) {
        console.error('Error creating user in Supabase Auth:', error);
        return NextResponse.json(
          { error: `Failed to create test user in Supabase Auth: ${error.message}` },
          { status: 500 }
        );
      }
      
      if (!data?.user?.id) {
        return NextResponse.json(
          { error: 'No user ID returned from Supabase Auth' },
          { status: 500 }
        );
      }
      
      userId = data.user.id;
      
      console.log(`Created new user in Supabase Auth with ID: ${userId}`);
    } else {
      console.log(`User already exists in Supabase Auth with ID: ${userId}`);
    }
    
    // Check if user has a profile
    const { data: existingProfile } = await supabaseAdmin
      .from('player_profiles')
      .select('*')
      .eq('email', testEmail)
      .single();
    
    if (existingProfile) {
      return NextResponse.json({
        message: 'Test user already exists',
        user: {
          id: userId,
          email: testEmail,
          password: testPassword,
          profile: existingProfile
        }
      });
    }
    
    // Create a profile for the user in player_profiles
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('player_profiles')
      .insert([{
        id: crypto.randomUUID(),
        user_id: userId,
        username: 'testuser',
        display_name: 'Test User',
        email: testEmail,
        experience_level: 'beginner',
        bio: 'This is a test user for development',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select();
    
    if (profileError) {
      console.error('Error creating profile in player_profiles:', profileError);
      return NextResponse.json(
        { error: `Failed to create profile in player_profiles: ${profileError.message}` },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      message: 'Test user created successfully',
      user: {
        id: userId,
        email: testEmail,
        password: testPassword,
        profile: profileData && profileData.length > 0 ? profileData[0] : null
      },
      note: 'You can now use this user to log in. If the account is new, you may need to check confirmation rules in Supabase.'
    });
  } catch (error) {
    console.error('Error creating test user:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `An unexpected error occurred: ${errorMessage}` },
      { status: 500 }
    );
  }
} 
 
 