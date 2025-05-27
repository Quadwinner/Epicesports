import { NextRequest, NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';

/**
 * GET debug information about database setup
 */
export async function GET(req: NextRequest) {
  try {
    console.log('Debugging database schema...');
    
    if (!supabaseAdmin) {
      return NextResponse.json({ 
        error: 'Admin client not available',
        adminClientExists: false
      }, { status: 500 });
    }
    
    // Check if tournaments table exists and its structure
    const { data: tableInfo, error: tableInfoError } = await supabaseAdmin
      .from('information_schema.tables')
      .select('*')
      .eq('table_name', 'tournaments');
    
    if (tableInfoError) {
      console.error('Error checking table info:', tableInfoError);
    }
    
    // Try to get columns information
    const { data: columnsInfo, error: columnsError } = await supabaseAdmin
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'tournaments');
    
    if (columnsError) {
      console.error('Error checking columns info:', columnsError);
    }
    
    // Try simple select to see what happens
    const { data: simpleSelect, error: selectError } = await supabase
      .from('tournaments')
      .select('id, name')
      .limit(1);
    
    // Check environment variables
    const envCheck = {
      NEXT_PUBLIC_SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    };
    
    return NextResponse.json({
      adminClientExists: !!supabaseAdmin,
      tableExists: !tableInfoError && tableInfo && tableInfo.length > 0,
      tableInfo: tableInfo || null,
      tableInfoError: tableInfoError?.message || null,
      columnsInfo: columnsInfo || null,
      columnsError: columnsError?.message || null,
      simpleSelectData: simpleSelect || null,
      simpleSelectError: selectError?.message || null,
      environment: envCheck
    });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({ 
      error: 'Debug failed', 
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
} 