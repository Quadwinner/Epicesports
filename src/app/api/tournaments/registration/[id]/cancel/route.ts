import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { supabase } from '@/lib/supabase';
import { z } from 'zod';

// Schema for validating cancellation request
const cancelSchema = z.object({
  reason: z.string().min(1, 'Reason is required'),
});

/**
 * API endpoint to cancel a registration when payment fails
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('=== Registration Cancellation Request ===');
    
    // Check authentication
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get registration ID from params
    const { id: registrationId } = params;
    console.log('Cancelling registration:', registrationId);

    // Parse and validate request body
    const body = await req.json();
    const result = cancelSchema.safeParse(body);
    
    if (!result.success) {
      console.log('Validation failed:', result.error.format());
      return NextResponse.json(
        { error: 'Invalid request data', details: result.error.format() },
        { status: 400 }
      );
    }

    const { reason } = result.data;

    // First, fetch the registration to ensure it exists and check ownership
    const { data: registration, error: fetchError } = await supabase
      .from('tournament_registrations')
      .select('*')
      .eq('id', registrationId)
      .single();

    if (fetchError) {
      console.error('Error fetching registration:', fetchError);
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      );
    }

    // Only allow cancellation of pending_payment registrations
    if (registration.status !== 'pending_payment') {
      console.log('Cannot cancel registration with status:', registration.status);
      return NextResponse.json(
        { error: `Cannot cancel registration with status: ${registration.status}` },
        { status: 400 }
      );
    }

    // Update registration status to cancelled
    const { data: updatedRegistration, error: updateError } = await supabase
      .from('tournament_registrations')
      .update({
        status: 'cancelled',
        payment_status: 'failed',
        cancellation_reason: reason,
        updated_at: new Date().toISOString()
      })
      .eq('id', registrationId)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating registration status:', updateError);
      return NextResponse.json(
        { error: 'Failed to cancel registration' },
        { status: 500 }
      );
    }

    console.log('Registration cancelled successfully:', updatedRegistration?.id);

    return NextResponse.json({
      success: true,
      message: 'Registration cancelled successfully',
      registration: updatedRegistration
    });

  } catch (error) {
    console.error('Error cancelling registration:', error);
    return NextResponse.json(
      { 
        error: 'Failed to cancel registration', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
} 