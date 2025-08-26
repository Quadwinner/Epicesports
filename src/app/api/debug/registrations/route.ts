import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    // Check if supabaseAdmin is available
    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Database configuration error' }, { status: 500 });
    }

    // Check admin authentication
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const email = searchParams.get('email');

    if (!userId && !email) {
      return NextResponse.json({ error: 'userId or email parameter required' }, { status: 400 });
    }

    let query = supabaseAdmin
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false });

    if (userId) {
      query = query.eq('user_id', userId);
    } else if (email) {
      query = query.eq('email', email);
    }

    const { data: registrations, error } = await query;

    if (error) {
      console.error('Error fetching registrations:', error);
      return NextResponse.json({ error: 'Failed to fetch registrations', details: error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      registrations: registrations || [],
      count: registrations?.length || 0,
      searchCriteria: { userId, email }
    });

  } catch (error) {
    console.error('Debug registrations error:', error);
    return NextResponse.json({ 
      error: 'Debug failed: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 });
  }
}




