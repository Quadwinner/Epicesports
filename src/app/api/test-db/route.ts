import { NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    console.log('Testing database connection...');
    
    // Test basic connection
    const { data: testConnection, error: connectionError } = await supabase
      .from('tournaments')
      .select('count')
      .limit(1);
    
    if (connectionError) {
      console.error('Connection error:', connectionError);
      return NextResponse.json({ 
        error: 'Connection failed', 
        details: connectionError 
      }, { status: 500 });
    }
    
    // Test admin client
    const adminAvailable = !!supabaseAdmin;
    
    // Test tournaments table structure
    const { data: tableData, error: tableError } = await supabase
      .from('tournaments')
      .select('*')
      .limit(1);
    
    return NextResponse.json({
      success: true,
      connection: 'OK',
      adminClient: adminAvailable,
      tournamentTable: tableError ? 'Error' : 'OK',
      tableError: tableError?.message,
      sampleData: tableData?.length || 0,
      env: {
        supabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        anonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        serviceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      }
    });
  } catch (error) {
    console.error('Test error:', error);
    return NextResponse.json({ 
      error: 'Test failed', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 