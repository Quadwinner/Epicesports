import { NextRequest, NextResponse } from 'next/server';
import { migrateUserToSupabase, migrateAllUsersToSupabase } from '@/lib/migration-to-supabase';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

/**
 * POST endpoint to migrate a specific user or all users from MongoDB to Supabase
 * This should be protected in production!
 */
export async function POST(req: NextRequest) {
  try {
    // Get the user from the session
    const session = await getServerSession(authOptions);
    
    // In production, you might want to check for admin role
    // if (!session?.user?.isAdmin) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }
    
    // Get request body
    const body = await req.json();
    const { userId, migrateAll } = body;
    
    // Validate request
    if (!userId && !migrateAll) {
      return NextResponse.json(
        { error: 'Either userId or migrateAll must be provided' },
        { status: 400 }
      );
    }
    
    // Migrate a specific user
    if (userId) {
      const result = await migrateUserToSupabase(userId);
      return NextResponse.json(result);
    }
    
    // Migrate all users
    if (migrateAll) {
      const results = await migrateAllUsersToSupabase();
      return NextResponse.json(results);
    }
    
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (error) {
    console.error('Error in migration endpoint:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to check migration status or documentation
 */
export async function GET(req: NextRequest) {
  return NextResponse.json({
    message: 'Migration API',
    documentation: 'POST to this endpoint with either { userId: "your-user-id" } or { migrateAll: true }',
    examples: [
      { 
        description: 'Migrate a specific user',
        request: 'POST /api/migration with body { "userId": "mongodb-user-id" }'
      },
      {
        description: 'Migrate all users',
        request: 'POST /api/migration with body { "migrateAll": true }'
      }
    ]
  });
} 
 
 