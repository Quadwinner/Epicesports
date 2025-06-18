import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature, verifyPayment } from '@/lib/razorpay';
import { updatePaymentInfo } from '@/lib/supabase-registrations';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { supabase, supabaseAdmin } from '@/lib/supabase';

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().optional(), // Make optional for test mode
  razorpay_payment_id: z.string().min(1, 'Payment ID is required'),
  razorpay_signature: z.string().optional(), // Make optional for test mode
  registrationId: z.string().optional(), // Make optional
  testMode: z.boolean().optional(), // Allow test mode flag
});

export async function POST(req: NextRequest) {
  try {
    console.log('=== Payment Verification Request ===');
    
    // Check authentication
    const session = await getServerSession();
    console.log('Session check:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      userEmail: session?.user?.email
    });
    
    if (!session?.user) {
      console.log('Authentication failed: No session or user found');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await req.json();
    console.log('Payment verification request body:', body);
    
    const result = verifyPaymentSchema.safeParse(body);
    
    if (!result.success) {
      console.log('Validation failed:', result.error.format());
      return NextResponse.json(
        { 
          error: 'Invalid request data',
          details: result.error.format()
        },
        { status: 400 }
      );
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      registrationId,
      testMode,
    } = result.data;

    // If no registration ID provided, try to find it by looking for recent registrations
    let finalRegistrationId = registrationId;
    
    if (!finalRegistrationId) {
      console.log('No registration ID provided, searching by user session...');
      
      // Find the most recent registration for this user for a paid tournament
      if (!supabaseAdmin) {
        return NextResponse.json(
          { error: 'Database configuration error' },
          { status: 500 }
        );
      }
      
      const { data: recentRegistrations, error: searchError } = await supabaseAdmin
        .from('tournament_registrations')
        .select('id, tournament_id, tournaments!inner(registration_fee)')
        .eq('payment_status', 'pending')
        .order('created_at', { ascending: false })
        .limit(5);
        
      if (!searchError && recentRegistrations && recentRegistrations.length > 0) {
        // Find the most recent paid tournament registration
        const paidRegistration = recentRegistrations.find(reg => 
          reg.tournaments && (reg.tournaments as any).registration_fee > 0
        );
        
        if (paidRegistration) {
          finalRegistrationId = paidRegistration.id;
          console.log('Found registration ID:', finalRegistrationId);
        }
      }
    }

    // Verify payment signature (skip for test mode)
    let isSignatureValid = true;
    
    if (!testMode && razorpay_order_id && razorpay_signature) {
      isSignatureValid = verifyPaymentSignature(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      if (!isSignatureValid) {
        return NextResponse.json(
          { error: 'Invalid payment signature' },
          { status: 400 }
        );
      }
    } else if (testMode) {
      console.log('Skipping signature verification for test mode payment');
    }

    // Verify payment with Razorpay API (skip for test mode)
    let payment = null;
    
    if (!testMode) {
      const paymentResult = await verifyPayment(razorpay_payment_id);
      
      if (!paymentResult.success || !paymentResult.payment) {
        return NextResponse.json(
          { error: 'Payment verification failed', details: paymentResult.error },
          { status: 400 }
        );
      }

      payment = paymentResult.payment;
      
      // Check if payment is captured/successful
      if (payment.status !== 'captured') {
        return NextResponse.json(
          { error: 'Payment not completed', status: payment.status },
          { status: 400 }
        );
      }
    } else {
      console.log('Skipping Razorpay API verification for test mode payment');
    }

    // Update registration with payment information
    try {
      if (finalRegistrationId) {
        await updatePaymentInfo(finalRegistrationId, {
          paymentStatus: 'completed',
          transactionId: razorpay_payment_id,
        });
      }
    } catch (updateError) {
      console.error('Error updating registration payment info:', updateError);
      // Payment is verified but database update failed
      // This should be handled carefully - maybe add to a queue for retry
    }

    if (!finalRegistrationId) {
      return NextResponse.json(
        { error: 'Could not find registration to update' },
        { status: 400 }
      );
    }

    // Update registration status to confirmed using admin client
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Database configuration error' },
        { status: 500 }
      );
    }
    
    const { data: updatedRegistration, error: updateError } = await supabaseAdmin
      .from('tournament_registrations')
      .update({
        payment_status: 'completed'
      })
      .eq('id', finalRegistrationId)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating registration:', updateError);
      return NextResponse.json(
        { error: 'Failed to confirm registration' },
        { status: 500 }
      );
    }

    // Note: Tournament team count is already incremented during registration

    console.log('Payment verified and registration confirmed:', finalRegistrationId);

    return NextResponse.json({
      success: true,
      message: testMode ? 'Test payment verified and registration confirmed' : 'Payment verified and registration confirmed',
      registration: updatedRegistration,
      testMode: testMode || false
    });

  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { error: 'Payment verification failed' },
      { status: 500 }
    );
  }
} 