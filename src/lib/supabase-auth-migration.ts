import { supabaseAdmin } from './supabase';
import { connectToDatabase } from './mongodb';
import { ObjectId } from 'mongodb';
import { hash } from 'bcryptjs';
import crypto from 'crypto';
import { createUUIDFromMongoId } from './migration-to-supabase';

// Hash strength for password
const HASH_ROUNDS = 10;

/**
 * Check if a user exists in the Supabase auth system
 */
export async function checkSupabaseAuthUser(email: string) {
  if (!supabaseAdmin) {
    throw new Error('Supabase admin client not available');
  }

  try {
    // First check if user exists in auth.users table
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id, email')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('Error checking for user in Supabase:', error);
      return { exists: false, error };
    }

    return { exists: !!data, user: data || null };
  } catch (error) {
    console.error('Exception checking for user in Supabase:', error);
    return { exists: false, error };
  }
}

/**
 * Create a user in Supabase Auth with the service role
 * Note: This requires service_role key and should ONLY be used during migration
 */
export async function createSupabaseAuthUser(userData: {
  email: string;
  password?: string;
  displayName?: string;
  mongoId?: string;
}) {
  if (!supabaseAdmin) {
    throw new Error('Supabase admin client not available');
  }

  try {
    // Generate a secure random password if none provided
    const password = userData.password || crypto.randomBytes(16).toString('hex');
    
    // Create the user using the admin API
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: userData.email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        display_name: userData.displayName || userData.email.split('@')[0],
        mongo_id: userData.mongoId || null,
        source: 'migration'
      }
    });

    if (error) {
      console.error('Error creating user in Supabase Auth:', error);
      return { success: false, error };
    }

    console.log(`Created user in Supabase Auth: ${userData.email}`);
    return { success: true, user: data.user };
  } catch (error) {
    console.error('Exception creating user in Supabase Auth:', error);
    return { success: false, error };
  }
}

/**
 * Migrate a user's authentication from MongoDB to Supabase
 */
export async function migrateAuthUser(mongoUserId: string) {
  try {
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
    
    // Check if user already exists in Supabase auth
    const { exists, user: existingUser } = await checkSupabaseAuthUser(mongoUser.email);
    
    if (exists) {
      console.log(`User already exists in Supabase Auth: ${mongoUser.email}`);
      return { 
        success: true, 
        user: existingUser,
        alreadyExists: true
      };
    }
    
    // Create the user in Supabase Auth
    const { success, user: newAuthUser, error } = await createSupabaseAuthUser({
      email: mongoUser.email,
      displayName: mongoUser.name || mongoUser.displayName,
      mongoId: mongoUser._id.toString()
    });
    
    if (!success) {
      throw new Error(`Failed to create auth user: ${error}`);
    }
    
    // Now ensure the user exists in the users table for RLS
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not available');
    }
    
    // Create a UUID from the MongoDB ID
    const supabaseUUID = createUUIDFromMongoId(mongoUser._id.toString());
    
    // Check if user already exists in users table
    const { data: existingTableUser } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', mongoUser.email)
      .maybeSingle();
    
    if (!existingTableUser) {
      // Add to users table for RLS purposes
      await supabaseAdmin
        .from('users')
        .insert({
          id: newAuthUser?.id || supabaseUUID,
          email: mongoUser.email,
          display_name: mongoUser.name || mongoUser.displayName,
          created_at: new Date(mongoUser.createdAt || mongoUser.created_at || Date.now()).toISOString(),
          updated_at: new Date().toISOString(),
          role: mongoUser.role || 'member'
        });
    }
    
    return { 
      success: true, 
      user: newAuthUser,
      alreadyExists: false
    };
  } catch (error) {
    console.error('Error migrating auth user:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Create tables required for Supabase authentication if they don't exist
 */
export async function ensureAuthTables() {
  if (!supabaseAdmin) {
    throw new Error('Supabase admin client not available');
  }
  
  try {
    const { data: tables, error: tablesError } = await supabaseAdmin.rpc('get_tables');
    
    if (tablesError) {
      console.error('Error checking tables:', tablesError);
      return false;
    }
    
    const usersTableExists = tables.some((table: { name: string }) => table.name === 'users');
    
    if (!usersTableExists) {
      console.log('Users table does not exist, creating one...');
      
      // Use raw SQL query through rpc instead of direct query method
      const { error: createError } = await supabaseAdmin.rpc('execute_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS users (
            id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
            email TEXT UNIQUE,
            display_name TEXT,
            role TEXT DEFAULT 'member',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
          );
          
          -- Enable Row Level Security
          ALTER TABLE users ENABLE ROW LEVEL SECURITY;
          
          -- Create policies
          CREATE POLICY "Allow users to read their own data" 
          ON users FOR SELECT 
          USING (auth.uid() = id);
          
          CREATE POLICY "Allow public read access for member data" 
          ON users FOR SELECT 
          USING (TRUE);
        `
      });
      
      if (createError) {
        console.error('Error creating users table:', createError);
        return false;
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error ensuring auth tables:', error);
    return false;
  }
} 
 
 