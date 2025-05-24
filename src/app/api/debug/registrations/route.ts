import { NextRequest, NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { connectToDatabase } from '@/lib/mongodb';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

/**
 * Debug endpoint to view registrations from all sources
 * NOTE: This should not be exposed in production, it's for debugging only
 */
export async function GET(req: NextRequest) {
  try {
    // Check authentication (optional)
    const session = await getServerSession(authOptions);
    
    // Get user ID from query params
    const searchParams = req.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    
    const result: Record<string, any> = {
      user: userId,
      supabase: { count: 0, registrations: [] },
      mongodb: { count: 0, registrations: [] },
      errors: []
    };
    
    // Get from Supabase
    try {
      let supabaseQuery = supabaseAdmin
        ?.from('tournament_registrations')
        .select('*, tournament:tournaments (*)');
      
      // Only proceed if supabaseAdmin and query are available
      if (supabaseQuery) {
        // Filter by user ID if provided
        if (userId) {
          // Try different formats of user ID
          const supabaseUserId = userId.length === 24 
            ? `${userId.substring(0, 8)}-${userId.substring(8, 12)}-${userId.substring(12, 16)}-${userId.substring(16, 20)}-${userId.substring(20, 24)}`
            : userId;
            
          console.log(`Using Supabase UUID format: ${supabaseUserId}`);
          supabaseQuery = supabaseQuery.or(`player_id.eq."${supabaseUserId}",user_id.eq."${supabaseUserId}"`);
        }
        
        supabaseQuery = supabaseQuery.limit(25);
        
        const supabaseResult = await supabaseQuery;
        
        if (supabaseResult?.error) {
          result.errors.push({ source: 'supabase', error: supabaseResult.error.message });
        } else if (supabaseResult?.data) {
          result.supabase.count = supabaseResult.data.length;
          result.supabase.registrations = supabaseResult.data;
        }
      } else {
        result.errors.push({ source: 'supabase', error: 'Supabase admin client not available' });
      }
    } catch (err: any) {
      result.errors.push({ source: 'supabase', error: err.message });
    }
    
    // Get from MongoDB
    try {
      const { db } = await connectToDatabase();
      
      // Create query object
      let query = {};
      
      // Filter by user ID if provided
      if (userId) {
        // Try to parse as ObjectId if it matches the pattern
        if (/^[0-9a-fA-F]{24}$/.test(userId)) {
          const { ObjectId } = await import('mongodb');
          query = {
            $or: [
              { userId: userId },
              { playerId: userId },
              { player_id: userId },
              { user_id: userId },
              // Try with ObjectId
              { userId: new ObjectId(userId) },
              { user_id: new ObjectId(userId) },
            ]
          };
        } else {
          query = {
            $or: [
              { userId: userId },
              { playerId: userId },
              { player_id: userId },
              { user_id: userId }
            ]
          };
        }
      }
      
      const mongoRegistrations = await db.collection('tournament_registrations')
        .find(query)
        .limit(25)
        .toArray();
        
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
    } catch (err: any) {
      result.errors.push({ source: 'mongodb', error: err.message });
    }
    
    // Add total count
    result.totalCount = result.supabase.count + result.mongodb.count;
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in debug registrations endpoint:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 
 
 