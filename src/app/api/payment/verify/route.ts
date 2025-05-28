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
    const session = await getServerSession();
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = await req.json();

    console.log('Payment verification request:', {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      registrationId
    });

    // Verify payment signature with Razorpay
    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      console.error('Invalid payment signature verification failed');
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
    if (payment.status !== 'captured') {
      console.error('Payment not captured, current status:', payment.status);
      return NextResponse.json(
        { error: 'Payment not completed', status: payment.status },
        { status: 400 }
      );
    }

    // Update registration with payment information
    try {
      await updatePaymentInfo(registrationId, {
        paymentStatus: 'completed',
        transactionId: razorpay_payment_id,
      });
      console.log('Payment info updated in database');
    } catch (updateError) {
      console.error('Error updating registration payment info:', updateError);
      // Payment is verified but database update failed
      // This should be handled carefully - maybe add to a queue for retry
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