import { NextRequest, NextResponse } from 'next/server';
import { ensureSupabaseSchema, createRequiredFunctions } from '@/lib/supabase-schema';
import { ensureAuthTables } from '@/lib/supabase-auth-migration';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

/**
 * GET endpoint to check Supabase schema
 */
export async function GET(req: NextRequest) {
  try {
    // Get the user from the session
    const session = await getServerSession(authOptions);
    
    // In production, you might want to check for admin role
    // if (!session?.user?.isAdmin) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }
    
    const result = await ensureSupabaseSchema();
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error checking Supabase schema:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

/**
 * POST endpoint to create tables and functions in Supabase
 */
export async function POST(req: NextRequest) {
  try {
    // Get the user from the session
    const session = await getServerSession(authOptions);
    
    // In production, you might want to check for admin role
    // if (!session?.user?.isAdmin) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }
    
    // First create required functions
    const functionsResult = await createRequiredFunctions();
    
    // Then create auth tables
    const authTablesResult = await ensureAuthTables();
    
    // Then create the rest of the schema
    const schemaResult = await ensureSupabaseSchema();
    
    // Destructure to avoid duplicate 'success' property
    const { success: schemaSuccess, ...restSchema } = schemaResult;
    
    return NextResponse.json({
      success: functionsResult && authTablesResult && schemaSuccess,
      functions: functionsResult,
      authTables: authTablesResult,
      ...restSchema
    });
  } catch (error) {
    console.error('Error creating Supabase schema:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 