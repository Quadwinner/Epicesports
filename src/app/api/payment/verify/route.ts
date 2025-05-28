import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature, verifyPayment } from '@/lib/razorpay';
import { updatePaymentInfo } from '@/lib/supabase-registrations';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1, 'Order ID is required'),
  razorpay_payment_id: z.string().min(1, 'Payment ID is required'),
  razorpay_signature: z.string().min(1, 'Signature is required'),
  registrationId: z.string().min(1, 'Registration ID is required'),
});

export async function POST(req: NextRequest) {
  try {
    console.log('=== Payment Verification Request ===');
    const session = await getServerSession();
    
    if (!session || !session.user) {
      console.log('Authentication failed: No session or user found');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = body;

    console.log('Payment verification request:', {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      registrationId
    });

    // Check if registration exists
    const { data: registration, error: fetchError } = await supabase
      .from('tournament_registrations')
      .select('*')
      .eq('id', registrationId)
      .single();

    if (fetchError) {
      console.error('Registration not found:', fetchError);
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      );
    }

    // Check if registration is in pending_payment status
    if (registration.status !== 'pending_payment') {
      console.warn('Registration is not in pending_payment status:', registration.status);
      // If already registered, return success
      if (registration.status === 'registered' && registration.payment_status === 'completed') {
        return NextResponse.json({
          success: true,
          message: 'Registration is already confirmed',
          registration
        });
      }
      
      return NextResponse.json(
        { error: `Registration is not in pending status. Current status: ${registration.status}` },
        { status: 400 }
      );
    }

    // Verify payment signature with Razorpay
    const isSignatureValid = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!isSignatureValid) {
      console.error('Invalid payment signature');
      
      // Update registration to failed status
      await updateRegistrationStatus(registrationId, 'failed', {
        payment_status: 'failed',
        failure_reason: 'Invalid payment signature',
        updated_at: new Date().toISOString()
      });
      
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    console.log('Payment signature verified successfully');

    // Verify payment with Razorpay API
    const paymentResult = await verifyPayment(razorpay_payment_id);
    
    if (!paymentResult.success || !paymentResult.payment) {
      console.error('Razorpay API payment verification failed:', paymentResult.error);
      
      // Update registration to failed status
      await updateRegistrationStatus(registrationId, 'failed', {
        payment_status: 'failed',
        failure_reason: paymentResult.error || 'Payment verification failed',
        updated_at: new Date().toISOString()
      });
      
      return NextResponse.json(
        { error: 'Payment verification failed', details: paymentResult.error },
        { status: 400 }
      );
    }

    const payment = paymentResult.payment;
    console.log('Payment details from Razorpay:', {
      id: payment.id,
      status: payment.status,
      amount: payment.amount,
      currency: payment.currency
    });
    
    // Check if payment is captured/successful
    if (payment.status !== 'captured' && payment.status !== 'authorized') {
      console.error('Payment not captured, current status:', payment.status);
      
      // Update registration to failed status
      await updateRegistrationStatus(registrationId, 'failed', {
        payment_status: 'failed',
        failure_reason: `Payment not completed. Status: ${payment.status}`,
        updated_at: new Date().toISOString()
      });
      
      return NextResponse.json(
        { error: 'Payment not completed', status: payment.status },
        { status: 400 }
      );
    }

    // Update registration with payment information via the helper function
    try {
      await updatePaymentInfo(registrationId, {
        paymentStatus: 'completed',
        transactionId: razorpay_payment_id,
      });
      console.log('Payment info updated in database via helper function');
    } catch (updateError) {
      console.error('Error updating registration payment info:', updateError);
      // Continue with direct update below
    }

    // Update registration status to confirmed
    const { data: updatedRegistration, error: updateError } = await supabase
      .from('tournament_registrations')
      .update({
        status: 'registered',
        payment_status: 'completed',
        transaction_id: razorpay_payment_id,
        payment_order_id: razorpay_order_id,
        payment_signature: razorpay_signature,
        updated_at: new Date().toISOString()
      })
      .eq('id', registrationId)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating registration:', updateError);
      return NextResponse.json(
        { error: 'Failed to confirm registration' },
        { status: 500 }
      );
    }

    console.log('Registration updated successfully:', updatedRegistration?.id);

    // Increment tournament team count only after successful payment
    if (updatedRegistration) {
      try {
        const { error: incrementError } = await supabase.rpc(
          'increment_tournament_teams',
          { tournament_id: updatedRegistration.tournament_id }
        );

        if (incrementError) {
          console.warn('Failed to increment tournament team count:', incrementError);
          // Don't fail the entire process for this
        } else {
          console.log('Tournament team count incremented successfully');
        }
      } catch (error) {
        console.warn('Error incrementing team count:', error);
      }
    }

    console.log('Payment verified and registration confirmed:', registrationId);

    return NextResponse.json({
      success: true,
      message: 'Payment verified and registration confirmed',
      registration: updatedRegistration
    });

  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { error: 'Payment verification failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Helper function to update registration status
async function updateRegistrationStatus(
  registrationId: string, 
  status: string, 
  additionalData: Record<string, any> = {}
) {
  try {
    const { data, error } = await supabase
      .from('tournament_registrations')
      .update({
        status,
        ...additionalData
      })
      .eq('id', registrationId)
      .select()
      .single();
      
    if (error) {
      console.error('Error updating registration status:', error);
      return { success: false, error };
    }
    
    console.log(`Registration ${registrationId} status updated to ${status}`);
    return { success: true, data };
  } catch (error) {
    console.error('Error in updateRegistrationStatus:', error);
    return { success: false, error };
  }
} 