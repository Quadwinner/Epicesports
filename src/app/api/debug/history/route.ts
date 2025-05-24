import { NextRequest, NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { connectToDatabase } from '@/lib/mongodb';
import { getMongoDBPlayerRegistrations } from '@/lib/mongodb-profiles';
import { getRegistrationsByMongoId } from '@/lib/supabase-registrations';

/**
 * Debug endpoint to test tournament history for a specific user ID
 * Usage: /api/debug/history?userId=YOUR_USER_ID
 */
export async function GET(req: NextRequest) {
  try {
    // Get user ID from query params
    const searchParams = req.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }
    
    // Results object
    const result: Record<string, any> = {
      userId: userId,
      supabase: { count: 0, registrations: [] },
      mongodb: { count: 0, registrations: [] },
      formattedHistory: [],
      errors: []
    };
    
    // Try direct MongoDB ID conversion
    try {
      console.log(`Trying to get registrations for MongoDB ID: ${userId}`);
      const supabaseRegistrations = await getRegistrationsByMongoId(userId);
      
      if (supabaseRegistrations.length > 0) {
        result.supabase.count = supabaseRegistrations.length;
        result.supabase.registrations = supabaseRegistrations;
      }
    } catch (err: any) {
      result.errors.push({ source: 'supabase_direct', error: err.message });
    }
    
    // Try MongoDB registrations
    try {
      console.log(`Trying to get MongoDB registrations for user: ${userId}`);
      const mongoRegistrations = await getMongoDBPlayerRegistrations(userId);
      
      if (mongoRegistrations.length > 0) {
        result.mongodb.count = mongoRegistrations.length;
        
        // Convert MongoDB objects to plain objects
        result.mongodb.registrations = mongoRegistrations.map((reg: any) => {
          if (reg._id) {
            return {
              ...reg,
              _id: reg._id.toString(),
              id: reg._id.toString()
            };
          }
          return reg;
        });
      }
    } catch (err: any) {
      result.errors.push({ source: 'mongodb', error: err.message });
    }
    
    // Format combined registrations
    const allRegistrations = [
      ...result.supabase.registrations,
      ...result.mongodb.registrations
    ];
    
    // Format for display
    result.formattedHistory = allRegistrations.map((reg: any) => ({
      registrationId: reg.id || reg._id,
      tournamentId: reg.tournamentId || reg.tournament_id,
      tournamentName: reg.tournament?.name || `Tournament ${(reg.tournamentId || reg.tournament_id || '').substring(0, 8)}`,
      game: reg.tournament?.game || 'Game',
      startDate: reg.tournament?.start_date || reg.tournament?.startDate || reg.registration_date || reg.created_at,
      teamName: reg.teamName || reg.team_name || 'Individual',
      registrationStatus: reg.status || 'pending',
      paymentStatus: reg.paymentStatus || reg.payment_status || 'pending',
      registrationDate: reg.registrationDate || reg.registration_date || reg.created_at || reg.createdAt || new Date().toISOString()
    }));
    
    // Add total count
    result.totalCount = result.supabase.count + result.mongodb.count;
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in debug history endpoint:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 
 
 