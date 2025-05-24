import { connectToDatabase } from './mongodb';
import { supabase, supabaseAdmin } from './supabase';
import { ObjectId } from 'mongodb';
import crypto from 'crypto';
import { migrateAuthUser } from './supabase-auth-migration';

/**
 * Migrate a MongoDB user to Supabase
 */
export async function migrateUserToSupabase(mongoUserId: string) {
  try {
    console.log(`Starting migration for user: ${mongoUserId}`);
    const { db } = await connectToDatabase();
    
    // Find the user in MongoDB
    let mongoUser;
    if (/^[0-9a-fA-F]{24}$/.test(mongoUserId)) {
      mongoUser = await db.collection('users').findOne({ _id: new ObjectId(mongoUserId) });
    } else {
      mongoUser = await db.collection('users').findOne({ 
        $or: [{ id: mongoUserId }, { email: mongoUserId }] 
      });
    }
    
    if (!mongoUser) {
      throw new Error(`User not found in MongoDB: ${mongoUserId}`);
    }
    
    console.log(`Found MongoDB user: ${mongoUser.email}`);
    
    // Create a UUID from the MongoDB ID
    const supabaseUUID = createUUIDFromMongoId(mongoUser._id.toString());
    
    // Check if Supabase admin client is available
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not available');
    }

    // First migrate the auth user to ensure we have a proper Supabase auth user
    const authResult = await migrateAuthUser(mongoUserId);
    
    if (!authResult.success) {
      throw new Error(`Failed to migrate auth user: ${authResult.error}`);
    }
    
    // Use the Supabase auth user ID if available
    let supabaseUserId = authResult.user?.id || supabaseUUID;
    
    // Migrate user profile
    await migrateUserProfile(mongoUser, supabaseUserId);
    
    // Migrate registrations
    await migrateUserRegistrations(mongoUser, supabaseUserId);
    
    return {
      success: true,
      mongoId: mongoUser._id.toString(),
      supabaseId: supabaseUserId,
      email: mongoUser.email,
      authMigrated: !authResult.alreadyExists
    };
  } catch (error) {
    console.error('Error migrating user to Supabase:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Migrate a user's profile to Supabase
 */
async function migrateUserProfile(mongoUser: any, supabaseUserId: string) {
  try {
    // Find the player profile in MongoDB
    const { db } = await connectToDatabase();
    const mongoPlayer = await db.collection('players').findOne({ 
      $or: [
        { userId: mongoUser._id },
        { user_id: mongoUser._id },
        { userId: mongoUser._id.toString() },
        { user_id: mongoUser._id.toString() },
        { email: mongoUser.email }
      ]
    });
    
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not available');
    }
    
    if (!mongoPlayer) {
      console.log(`No player profile found for user ${mongoUser.email}, creating one...`);
      
      // Create basic profile in Supabase
      const { error } = await supabaseAdmin
        .from('profiles')
        .insert({
          id: crypto.randomUUID(),
          user_id: supabaseUserId,
          username: (mongoUser.name || mongoUser.email || '').replace(/\s+/g, '').toLowerCase().substring(0, 15) + Math.floor(Math.random() * 1000),
          display_name: mongoUser.name || mongoUser.displayName || mongoUser.email?.split('@')[0],
          email: mongoUser.email,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
        
      if (error) {
        console.error('Error creating user profile in Supabase:', error);
        throw error;
      }
      
      console.log(`Created basic profile in Supabase for ${mongoUser.email}`);
      return;
    }
    
    console.log(`Found MongoDB player profile for ${mongoUser.email}`);
    
    // Create profile in Supabase
    const { error } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: crypto.randomUUID(),
        user_id: supabaseUserId,
        username: mongoPlayer.username || (mongoUser.email || '').split('@')[0] + Math.floor(Math.random() * 1000),
        display_name: mongoPlayer.displayName || mongoPlayer.display_name || mongoUser.name,
        email: mongoUser.email,
        bio: mongoPlayer.bio || '',
        avatar_url: mongoPlayer.avatarUrl || mongoPlayer.avatar_url || null,
        experience_level: mongoPlayer.experienceLevel || mongoPlayer.experience_level || 'beginner',
        main_game: mongoPlayer.mainGame || mongoPlayer.main_game || null,
        country: mongoPlayer.country || null,
        state: mongoPlayer.state || null,
        city: mongoPlayer.city || null,
        created_at: new Date(mongoPlayer.createdAt || mongoPlayer.created_at || Date.now()).toISOString(),
        updated_at: new Date().toISOString()
      });
      
    if (error) {
      console.error('Error creating player profile in Supabase:', error);
      throw error;
    }
    
    console.log(`Created profile in Supabase for ${mongoUser.email}`);
  } catch (error) {
    console.error('Error migrating user profile:', error);
    throw error;
  }
}

/**
 * Migrate a user's tournament registrations to Supabase
 */
async function migrateUserRegistrations(mongoUser: any, supabaseUserId: string) {
  try {
    const { db } = await connectToDatabase();
    
    // Find registrations in MongoDB
    const registrations = await db.collection('tournament_registrations').find({
      $or: [
        { userId: mongoUser._id },
        { user_id: mongoUser._id },
        { userId: mongoUser._id.toString() },
        { user_id: mongoUser._id.toString() },
        { 'captain.email': mongoUser.email },
        { email: mongoUser.email }
      ]
    }).toArray();
    
    if (registrations.length === 0) {
      console.log(`No registrations found for user ${mongoUser.email}`);
      return;
    }
    
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not available');
    }
    
    console.log(`Found ${registrations.length} registrations in MongoDB for ${mongoUser.email}`);
    
    // Migrate each registration
    for (const reg of registrations) {
      // First check if tournament exists in Supabase
      let tournamentId = reg.tournamentId || reg.tournament_id;
      
      // Convert MongoDB ObjectID to UUID if needed
      if (tournamentId && typeof tournamentId === 'object' && tournamentId._id) {
        tournamentId = createUUIDFromMongoId(tournamentId._id.toString());
      } else if (tournamentId && /^[0-9a-fA-F]{24}$/.test(tournamentId)) {
        tournamentId = createUUIDFromMongoId(tournamentId);
      }
      
      // Check if tournament exists in Supabase
      const { data: tournament, error: tournamentError } = await supabaseAdmin
        .from('tournaments')
        .select('id, name')
        .eq('id', tournamentId)
        .maybeSingle();
        
      if (tournamentError || !tournament) {
        console.log(`Tournament not found in Supabase: ${tournamentId}, skipping registration`);
        continue;
      }
      
      // Insert registration into Supabase
      const { error } = await supabaseAdmin
        .from('tournament_registrations')
        .insert({
          tournament_id: tournamentId,
          user_id: supabaseUserId,
          player_id: supabaseUserId,
          team_name: reg.teamName || reg.team_name || 'Team',
          status: reg.status || 'registered',
          payment_status: reg.paymentStatus || reg.payment_status || 'pending',
          created_at: new Date(reg.createdAt || reg.created_at || Date.now()).toISOString(),
          updated_at: new Date().toISOString()
        });
        
      if (error) {
        console.error(`Error migrating registration for tournament ${tournamentId}:`, error);
      } else {
        console.log(`Migrated registration for tournament ${tournamentId}`);
        
        // Update tournament count
        try {
          const { data: tournamentData } = await supabaseAdmin
            .from('tournaments')
            .select('current_teams')
            .eq('id', tournamentId)
            .single();
            
          if (tournamentData) {
            await supabaseAdmin
              .from('tournaments')
              .update({ current_teams: (tournamentData.current_teams || 0) + 1 })
              .eq('id', tournamentId);
              
            console.log(`Updated tournament count for ${tournamentId}`);
          }
        } catch (err) {
          console.error(`Error updating tournament count:`, err);
        }
      }
    }
    
    console.log(`Completed registration migration for ${mongoUser.email}`);
  } catch (error) {
    console.error('Error migrating user registrations:', error);
    throw error;
  }
}

/**
 * Migrate all MongoDB users to Supabase
 */
export async function migrateAllUsersToSupabase() {
  try {
    const { db } = await connectToDatabase();
    
    // Get all users from MongoDB
    const mongoUsers = await db.collection('users').find({}).toArray();
    
    console.log(`Found ${mongoUsers.length} users in MongoDB`);
    
    const results: {
      total: number;
      success: number;
      failed: number;
      failures: Array<{ id: string; email: string; error?: string }>;
    } = {
      total: mongoUsers.length,
      success: 0,
      failed: 0,
      failures: []
    };
    
    // Migrate each user
    for (const user of mongoUsers) {
      try {
        const result = await migrateUserToSupabase(user._id.toString());
        if (result.success) {
          results.success++;
        } else {
          results.failed++;
          results.failures.push({
            id: user._id.toString(),
            email: user.email,
            error: result.error
          });
        }
      } catch (error) {
        results.failed++;
        results.failures.push({
          id: user._id.toString(),
          email: user.email,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
    
    return results;
  } catch (error) {
    console.error('Error migrating all users:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Convert a MongoDB ObjectID format to a UUID-like format
 * This is used to maintain compatibility with old IDs in a Supabase environment
 */
export function createUUIDFromMongoId(mongoId: string): string {
  if (!mongoId || mongoId.length !== 24) {
    throw new Error('Invalid MongoDB ID format');
  }
  
  // Instead of trying to format the MongoDB ID as a UUID (which doesn't work),
  // generate a new proper UUID that we can use in Supabase
  try {
    // Create a deterministic UUID by using the mongoId as a namespace
    // This is better than using crypto.randomUUID() because it will
    // generate the same UUID for the same MongoDB ID
    const { v5 } = require('uuid');
    // Use DNS namespace as default
    const NAMESPACE = '6ba7b810-9dad-11d1-80b4-00c04fd430c8';
    return v5(mongoId, NAMESPACE);
  } catch (error) {
    // Fallback to crypto.randomUUID() if uuid package is not available
    return crypto.randomUUID();
  }
}

/**
 * Convert a UUID format back to a MongoDB ObjectID format
 */
export function createMongoIdFromUUID(uuid: string): string | null {
  if (!uuid || uuid.length < 24) return null;
  
  // Remove all hyphens and take the first 24 chars
  return uuid.replace(/-/g, '').substring(0, 24);
}

/**
 * Generate a deterministic UUID from any string
 * Useful when you need a consistent UUID for a value
 */
export async function generateDeterministicUUID(value: string): Promise<string> {
  try {
    const { v5: uuidv5 } = await import('uuid');
    // Use DNS namespace as default
    const NAMESPACE = '6ba7b810-9dad-11d1-80b4-00c04fd430c8';
    return uuidv5(value, NAMESPACE);
  } catch (error) {
    console.error('Error generating deterministic UUID:', error);
    // Fallback to a simpler method if uuid package is not available
    return createUUIDFromMongoId(value.padEnd(24, '0').substring(0, 24));
  }
} 
 
 