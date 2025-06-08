import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

/**
 * Debug endpoint to fix existing tournament registrations
 * This updates registrations to use the correct deterministic user ID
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
    
    let userId = session.user.id;
    const originalUserId = userId;
    const userEmail = session.user.email;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID not found in session' },
        { status: 400 }
      );
    }
    
    console.log('DEBUG: Fix registrations - Original user ID:', originalUserId);
    console.log('DEBUG: Fix registrations - User email:', userEmail);
    
    // Generate the deterministic UUID using the same method as other endpoints
    try {
      const { validate: isValidUUID, v5: uuidv5 } = await import('uuid');
      
      if (!isValidUUID(userId)) {
        console.log('DEBUG: Fix registrations - Generating deterministic UUID...');
        const NAMESPACE = '6ba7b810-9dad-11d1-80b4-00c04fd430c8';
        userId = uuidv5(userId, NAMESPACE);
        console.log('DEBUG: Fix registrations - Generated UUID:', userId);
      }
    } catch (uuidError) {
      console.error('Error generating UUID:', uuidError);
    }
    
    // First, let's see what registrations exist in the database
    const { data: allRegistrations, error: allError } = await supabase
      .from('tournament_registrations')
      .select('id, user_id, tournament_id, team_name, status, created_at');
      
    if (allError) {
      console.error('Error fetching registrations:', allError);
      return NextResponse.json({ error: 'Failed to fetch registrations' }, { status: 500 });
    }
    
    console.log('DEBUG: Fix registrations - All registrations in database:', allRegistrations);
    
    // Check if there are any registrations with the correct user ID
    const correctRegistrations = allRegistrations?.filter(reg => reg.user_id === userId) || [];
    console.log('DEBUG: Fix registrations - Registrations with correct user ID:', correctRegistrations);
    
    // If we already have registrations with the correct user ID, no need to fix
    if (correctRegistrations.length > 0) {
      return NextResponse.json({
        message: 'Registrations already have correct user IDs',
        correctRegistrations,
        correctUserId: userId
      });
    }
    
    // Look for registrations that might belong to this user but have wrong user IDs
    // First, check for null user_id registrations (which is what we see in the logs)
    const nullUserIdRegistrations = allRegistrations?.filter(reg => reg.user_id === null) || [];
    
    // Also check for recent registrations with random UUIDs
    const recentRegistrations = allRegistrations?.filter(reg => {
      const createdAt = new Date(reg.created_at);
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return createdAt > oneDayAgo && reg.user_id !== userId; // Registrations from the last 24 hours with wrong user_id
    }) || [];
    
    const registrationsToFix = [...nullUserIdRegistrations, ...recentRegistrations];
    
    console.log('DEBUG: Fix registrations - Null user_id registrations:', nullUserIdRegistrations);
    console.log('DEBUG: Fix registrations - Recent registrations (last 24h):', recentRegistrations);
    console.log('DEBUG: Fix registrations - Total registrations to fix:', registrationsToFix);
    
    if (registrationsToFix.length === 0) {
      return NextResponse.json({
        message: 'No registrations found to fix',
        allRegistrations,
        correctUserId: userId,
        originalUserId,
        details: 'Checked for null user_id and recent registrations with wrong user_id'
      });
    }
    
    // Update registrations to use the correct user ID
    const updatePromises = registrationsToFix.map(async (reg) => {
      console.log(`DEBUG: Fix registrations - Updating registration ${reg.id} from user_id ${reg.user_id} to ${userId}`);
      
      const { data, error } = await supabase
        .from('tournament_registrations')
        .update({ user_id: userId })
        .eq('id', reg.id)
        .select();
      
      if (error) {
        console.error(`Error updating registration ${reg.id}:`, error);
        return { id: reg.id, success: false, error: error.message, originalUserId: reg.user_id };
      }
      
      return { id: reg.id, success: true, data, originalUserId: reg.user_id };
    });
    
    const results = await Promise.all(updatePromises);
    
    // Count successes and failures
    const successes = results.filter(r => r.success).length;
    const failures = results.filter(r => !r.success).length;
    
    console.log('DEBUG: Fix registrations - Update results:', { successes, failures });
    
    return NextResponse.json({
      message: `Fixed ${successes} registrations, ${failures} failures`,
      results,
      correctUserId: userId,
      originalUserId,
      updatedRegistrations: registrationsToFix.length
    });
    
  } catch (error) {
    console.error('Error in fix registrations:', error);
    return NextResponse.json({ 
      error: 'Failed to fix registrations',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

/**
 * GET endpoint to show current registration status
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    let userId = session.user.id;
    const originalUserId = userId;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID not found in session' },
        { status: 400 }
      );
    }
    
    // Generate deterministic UUID
    try {
      const { validate: isValidUUID, v5: uuidv5 } = await import('uuid');
      
      if (!isValidUUID(userId)) {
        const NAMESPACE = '6ba7b810-9dad-11d1-80b4-00c04fd430c8';
        userId = uuidv5(userId, NAMESPACE);
      }
    } catch (uuidError) {
      console.error('Error generating UUID:', uuidError);
    }
    
    // Get all registrations
    const { data: allRegistrations } = await supabase
      .from('tournament_registrations')
      .select('id, user_id, tournament_id, team_name, status, created_at');
    
    // Get registrations for correct user ID
    const { data: userRegistrations } = await supabase
      .from('tournament_registrations')
      .select(`
        *,
        tournament:tournaments (name, game, start_date)
      `)
      .eq('user_id', userId);
    
    return NextResponse.json({
      userInfo: {
        originalUserId,
        correctUserId: userId,
        email: session.user.email
      },
      totalRegistrations: allRegistrations?.length || 0,
      userRegistrations: userRegistrations?.length || 0,
      registrations: userRegistrations || [],
      allRegistrations: allRegistrations || []
    });
    
  } catch (error) {
    console.error('Error getting registration status:', error);
    return NextResponse.json({ 
      error: 'Failed to get registration status',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
} 