import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { sendEmail } from '@/lib/resend';

export async function GET(req: NextRequest) {
  try {
    console.log('=== Email Debug Test ===');

    // 1. Check environment variables
    const envCheck = {
      hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasSupabaseServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      hasResendKey: !!process.env.RESEND_API_KEY,
      hasFromEmail: !!process.env.FROM_EMAIL,
      hasNextAuthSecret: !!process.env.NEXTAUTH_SECRET,
      hasNextAuthUrl: !!process.env.NEXTAUTH_URL,
    };

    console.log('Environment check:', envCheck);

    // 2. Check supabaseAdmin
    const supabaseCheck = {
      supabaseAdminExists: !!supabaseAdmin,
    };

    console.log('Supabase check:', supabaseCheck);

    // 3. Check session
    let sessionCheck;
    try {
      const session = await getServerSession(authOptions);
      sessionCheck = {
        hasSession: !!session,
        hasUser: !!session?.user,
        userRole: session?.user?.role || 'none',
      };
    } catch (sessionError) {
      sessionCheck = { error: sessionError.message };
    }

    console.log('Session check:', sessionCheck);

    // 4. Test basic Supabase connection
    let dbCheck;
    if (supabaseAdmin) {
      try {
        const { data, error } = await supabaseAdmin
          .from('player_profiles')
          .select('count')
          .limit(1);
        
        dbCheck = {
          canConnect: !error,
          error: error?.message || null,
          hasData: !!data,
        };
      } catch (dbError) {
        dbCheck = { error: dbError.message };
      }
    } else {
      dbCheck = { error: 'supabaseAdmin is null' };
    }

    console.log('Database check:', dbCheck);

    // 5. Test email sending (only if we have the key)
    let emailCheck;
    if (process.env.RESEND_API_KEY) {
      try {
        const testResult = await sendEmail({
          to: ['test@example.com'],
          subject: 'Test Email',
          text: 'This is a test email',
        });

        emailCheck = {
          emailServiceWorking: testResult.success,
          error: testResult.error?.message || null,
        };
      } catch (emailError) {
        emailCheck = { error: emailError.message };
      }
    } else {
      emailCheck = { error: 'No RESEND_API_KEY found' };
    }

    console.log('Email check:', emailCheck);

    return NextResponse.json({
      success: true,
      debug: {
        environment: envCheck,
        supabase: supabaseCheck,
        session: sessionCheck,
        database: dbCheck,
        email: emailCheck,
      },
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Debug test error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
