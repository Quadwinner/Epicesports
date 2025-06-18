import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

/**
 * POST to register a user for a tournament
 */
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
    
    // Parse the request body
    const data = await req.json();
    
    // Validate required fields
    if (!data.tournamentId) {
      return NextResponse.json(
        { error: 'Tournament ID is required' },
        { status: 400 }
      );
    }
    
    // Get the user ID
    const userId = session.user.id;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID not found in session' },
        { status: 400 }
      );
    }

    // Check if supabaseAdmin is available
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Database admin access not available' },
        { status: 500 }
      );
    }

    // Check if user is already registered for this tournament
    const { data: existingRegistration, error: checkError } = await supabaseAdmin
      .from('tournament_registrations')
      .select('id')
      .eq('tournament_id', data.tournamentId)
      .eq('player_id', userId)
      .maybeSingle();

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 = no rows found (expected)
      console.error('Error checking existing registration:', checkError);
      return NextResponse.json(
        { error: 'Failed to check existing registration' },
        { status: 500 }
      );
    }

    if (existingRegistration) {
      return NextResponse.json(
        { error: 'You are already registered for this tournament' },
        { status: 400 }
      );
    }

    // Variable to store the final player ID to use
    let playerId: string | null = null;

    // First, check if player exists by ID or email
    let { data: existingPlayer, error: playerCheckError } = await supabaseAdmin
      .from('players')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    // If not found by ID, try finding by email
    if (!existingPlayer && session.user.email) {
      const { data: playerByEmail } = await supabaseAdmin
        .from('players')
        .select('id')
        .eq('email', session.user.email)
        .maybeSingle();
      
      if (playerByEmail) {
        console.log('Found existing player by email:', playerByEmail.id);
        existingPlayer = playerByEmail;
      }
    }

    if (playerCheckError && playerCheckError.code !== 'PGRST116') {
      console.error('Error checking player existence:', playerCheckError);
      return NextResponse.json(
        { error: 'Failed to verify player information' },
        { status: 500 }
      );
    }

    // If player doesn't exist, create them
    if (!existingPlayer) {
      console.log('Creating new player record for user:', userId);
      
      const playerData = {
        id: userId, // Use the NextAuth user ID as UUID
        username: session.user.email?.split('@')[0] || `user_${userId.substring(0, 8)}`,
        display_name: session.user.name || 'Player',
        email: session.user.email,
        main_game: 'unknown',
        user_id: userId // Also store in user_id field for auth relationship
      };

      const { data: newPlayer, error: playerCreateError } = await supabaseAdmin
        .from('players')
        .insert([playerData])
        .select()
        .single();

      if (playerCreateError) {
        console.error('Error creating player:', playerCreateError);
        // If UUID issue, try alternative approach without setting ID
        console.log('Trying alternative player creation...');
        
        const altPlayerData = {
          username: session.user.email?.split('@')[0] || `user_${Date.now()}`,
          display_name: session.user.name || 'Player',
          email: session.user.email,
          main_game: 'unknown',
          user_id: userId
        };

        const { data: altPlayer, error: altError } = await supabaseAdmin
          .from('players')
          .insert([altPlayerData])
          .select()
          .single();

        if (altError) {
          console.error('Alternative player creation failed:', altError);
        } else {
          console.log('Created player with auto-generated ID:', altPlayer.id);
          // Update registrationData to use the new player ID (will be declared below)
          playerId = altPlayer.id;
        }
      } else {
        console.log('Created player successfully:', newPlayer.id);
        playerId = newPlayer.id;
      }
    }

    // Use the determined player ID (either existing player, new player, or alternative player)
    const finalPlayerId = playerId || existingPlayer?.id || userId;

    // Create the registration using admin client to bypass RLS
    let registrationData = {
      tournament_id: data.tournamentId,
      player_id: finalPlayerId,
      team_data: {
        teamName: data.teamName || 'Individual Entry',
        leaderName: data.leaderName || session.user.name,
        leaderEmail: data.leaderEmail || session.user.email,
        leaderPhone: data.leaderPhone || '',
        teamMembers: data.teamMembers || [],
        notes: data.notes || ''
      },
      status: 'registered',
      payment_status: 'pending'
    };

    let { data: registration, error: insertError } = await supabaseAdmin
      .from('tournament_registrations')
      .insert([registrationData])
      .select()
      .single();

    if (insertError) {
      console.error('Error creating registration:', insertError);
      
      // Handle specific error cases
      if (insertError.code === '23505') { // Unique constraint violation
        return NextResponse.json(
          { error: 'You are already registered for this tournament' },
          { status: 400 }
        );
      }
      
      // If foreign key constraint error, try without player_id
      if (insertError.code === '23503') {
        console.log('Foreign key constraint error, trying alternative registration approach...');
        
        // Try registration without the player_id foreign key
        const alternativeData = {
          tournament_id: data.tournamentId,
          team_data: {
            userId: userId, // Store user ID in team_data instead
            teamName: data.teamName || 'Individual Entry',
            leaderName: data.leaderName || session.user.name,
            leaderEmail: data.leaderEmail || session.user.email,
            leaderPhone: data.leaderPhone || '',
            teamMembers: data.teamMembers || [],
            notes: data.notes || ''
          },
          status: 'registered',
          payment_status: 'pending'
        };
        
        const { data: altRegistration, error: altError } = await supabaseAdmin
          .from('tournament_registrations')
          .insert([alternativeData])
          .select()
          .single();
          
        if (altError) {
          console.error('Alternative registration also failed:', altError);
          return NextResponse.json(
            { error: 'Failed to create registration', details: altError.message },
            { status: 500 }
          );
        }
        
        // Use alternative registration data
        registration = altRegistration;
      } else {
        return NextResponse.json(
          { error: 'Failed to create registration', details: insertError.message },
          { status: 500 }
        );
      }
    }

    // Try to increment tournament current_teams count
    try {
      // First get current count
      const { data: tournament, error: fetchError } = await supabaseAdmin
        .from('tournaments')
        .select('current_teams')
        .eq('id', data.tournamentId)
        .single();
        
      if (!fetchError && tournament) {
        const newCount = (tournament.current_teams || 0) + 1;
        const { error: updateError } = await supabaseAdmin
          .from('tournaments')
          .update({ current_teams: newCount })
          .eq('id', data.tournamentId);
          
        if (updateError) {
          console.error('Failed to update tournament count:', updateError);
        } else {
          console.log('Successfully updated tournament count to:', newCount);
        }
      } else {
        console.error('Failed to fetch tournament for count update:', fetchError);
      }
    } catch (countError) {
      console.error('Error updating tournament count:', countError);
      // Don't fail the registration if team count update fails
    }

    return NextResponse.json({
      success: true,
      message: 'Successfully registered for tournament',
      registration: {
        id: registration.id,
        tournamentId: data.tournamentId,
        teamName: data.teamName || 'Individual Entry',
        status: 'registered',
        registeredAt: registration.created_at
      }
    });
  } catch (error: any) {
    console.error('Error registering for tournament:', error);
    
    return NextResponse.json({
      error: 'Failed to register for tournament',
      details: error?.message || 'An unknown error occurred'
    }, { status: 500 });
  }
}

/**
 * GET tournament registrations for the current user
 */
export async function GET(req: NextRequest) {
  try {
    // Get the user from the session
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID not found in session' },
        { status: 400 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Database admin access not available' },
        { status: 500 }
      );
    }

    // Get user's tournament registrations
    const { data: registrations, error } = await supabaseAdmin
      .from('tournament_registrations')
      .select(`
        id,
        tournament_id,
        team_data,
        status,
        payment_status,
        created_at,
        tournaments (
          id,
          name,
          game,
          game_image,
          start_date,
          end_date,
          status
        )
      `)
      .eq('player_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching registrations:', error);
      return NextResponse.json(
        { error: 'Failed to fetch registrations' },
        { status: 500 }
      );
    }

    // Transform the data for frontend
    const transformedRegistrations = registrations?.map(reg => ({
      id: reg.id,
      tournamentId: reg.tournament_id,
      tournamentName: (reg.tournaments as any)?.name || 'Unknown Tournament',
      game: (reg.tournaments as any)?.game || 'Unknown Game',
      gameImage: (reg.tournaments as any)?.game_image || '/images/default-game.jpg',
      startDate: (reg.tournaments as any)?.start_date,
      teamName: (reg.team_data as any)?.teamName || 'Team',
      registrationStatus: reg.status,
      paymentStatus: reg.payment_status,
      registeredAt: reg.created_at
    })) || [];

    return NextResponse.json({ registrations: transformedRegistrations });
  } catch (error: any) {
    console.error('Error fetching registrations:', error);
    
    return NextResponse.json({
      error: 'Failed to fetch registrations',
      details: error?.message || 'An unknown error occurred'
    }, { status: 500 });
  }
}
