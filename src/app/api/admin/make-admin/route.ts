import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    // Get the user from the session
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { email } = await req.json();
    const targetEmail = email || session.user.email;

    console.log('Making user admin:', targetEmail);

    // Add role column to player_profiles if it doesn't exist
    try {
      await supabaseAdmin.rpc('exec', {
        sql: `ALTER TABLE player_profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'member';`
      });
    } catch (alterError) {
      console.log('Role column may already exist:', alterError);
    }

    // Update the user's role to admin in player_profiles
    const { data: updatedProfile, error: updateError } = await supabaseAdmin
      .from('player_profiles')
      .update({ role: 'admin' })
      .eq('id', session.user.id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating user role:', updateError);
      return NextResponse.json(
        { error: 'Failed to update user role', details: updateError },
        { status: 500 }
      );
    }

    // Also update in user_auth table if user exists there
    try {
      await supabaseAdmin
        .from('user_auth')
        .update({ role: 'admin' })
        .eq('user_id', session.user.id);
    } catch (authError) {
      console.log('User not in user_auth table, skipping...');
    }

    return NextResponse.json({
      success: true,
      message: 'User role updated to admin successfully',
      profile: updatedProfile
    });

  } catch (error) {
    console.error('Make admin error:', error);
    return NextResponse.json(
      { error: 'Failed to make user admin', details: error },
      { status: 500 }
    );
  }
}

