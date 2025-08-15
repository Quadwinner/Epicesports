import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    console.log('Testing notify-players debug...');
    
    // Test 1: Check if supabaseAdmin is available
    if (!supabaseAdmin) {
      return NextResponse.json({ 
        error: 'supabaseAdmin is null', 
        env_check: {
          SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
          SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
          RESEND_API_KEY: !!process.env.RESEND_API_KEY,
          FROM_EMAIL: !!process.env.FROM_EMAIL
        }
      }, { status: 500 });
    }

    // Test 2: Try a simple Supabase query
    console.log('Testing Supabase connection...');
    const { data, error } = await supabaseAdmin
      .from('player_profiles')
      .select('id, username')
      .limit(1);

    if (error) {
      return NextResponse.json({ 
        error: 'Supabase query failed', 
        supabase_error: error,
        env_check: {
          SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
          SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'NOT_SET',
          RESEND_API_KEY: process.env.RESEND_API_KEY ? 'SET' : 'NOT_SET',
          FROM_EMAIL: process.env.FROM_EMAIL
        }
      }, { status: 500 });
    }

    // Test 3: Test Resend import
    try {
      const { sendEmail } = await import('@/lib/resend');
      console.log('Resend import successful');
    } catch (resendError) {
      return NextResponse.json({ 
        error: 'Resend import failed', 
        resend_error: resendError 
      }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'All tests passed',
      supabase_test: data,
      env_check: {
        SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'NOT_SET',
        RESEND_API_KEY: process.env.RESEND_API_KEY ? 'SET' : 'NOT_SET',
        FROM_EMAIL: process.env.FROM_EMAIL
      }
    });

  } catch (error) {
    console.error('Debug test error:', error);
    return NextResponse.json({ 
      error: 'Unexpected error', 
      details: error,
      stack: error instanceof Error ? error.stack : 'No stack trace'
    }, { status: 500 });
  }
}
