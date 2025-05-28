import { NextRequest, NextResponse } from 'next/server';
import { createRazorpayOrder } from '@/lib/razorpay';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

const createOrderSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  tournamentId: z.string().min(1, 'Tournament ID is required'),
  teamName: z.string().min(1, 'Team name is required'),
  currency: z.string().optional().default('INR'),
});

export async function POST(req: NextRequest) {
  try {
    console.log('=== Payment Order Creation Request ===');
    
    // Check authentication with more detailed logging
    const session = await getServerSession();
    console.log('Session check:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      userEmail: session?.user?.email,
      userId: session?.user?.id
    });
    
    if (!session?.user) {
      console.log('Authentication failed: No session or user found');
      return NextResponse.json(
        { error: 'Authentication required', details: 'Please log in to continue' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await req.json();
    console.log('Request body:', body);
    
    const result = createOrderSchema.safeParse(body);
    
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

    const { amount, tournamentId, teamName, currency } = result.data;

    // Create a short receipt ID (max 40 characters)
    // Use first 8 chars of tournament ID + timestamp suffix
    const shortTournamentId = tournamentId.substring(0, 8);
    const timestamp = Date.now().toString().slice(-6); // Last 6 digits
    const receipt = `trn_${shortTournamentId}_${timestamp}`;

    console.log('Creating Razorpay order with receipt:', receipt, 'length:', receipt.length);
    console.log('Amount (should be in paise):', amount);

    // Create real Razorpay order - no fallbacks or mock payments
    const orderResult = await createRazorpayOrder({
      amount,
      currency,
      receipt,
      notes: {
        tournamentId,
        teamName,
        userId: session.user.id || session.user.email || '',
        type: 'tournament_registration',
      },
    });

    if (!orderResult.success || !orderResult.order) {
      console.error('Error creating Razorpay order:', orderResult.error);
      
      // Return specific error messages for different failure types
      if (orderResult.error?.includes('credentials') || orderResult.error?.includes('authentication')) {
        return NextResponse.json(
          { 
            error: 'Payment system configuration error', 
            details: 'Invalid Razorpay credentials. Please verify the API keys.',
            technicalDetails: orderResult.error
          },
          { status: 500 }
        );
      }

      if (orderResult.error?.includes('Network') || orderResult.error?.includes('ECONNREFUSED')) {
        return NextResponse.json(
          { 
            error: 'Payment gateway connection error', 
            details: 'Unable to connect to Razorpay. Please check your internet connection and try again.',
            technicalDetails: orderResult.error
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Failed to create payment order', 
          details: orderResult.error || 'Unknown error occurred while creating payment order',
          suggestion: 'Please try again in a few moments or contact support if the issue persists.'
        },
        { status: 500 }
      );
    }

    console.log('Payment order created successfully:', orderResult.order.id);

    // Return order details
    return NextResponse.json({
      success: true,
      order: {
        id: orderResult.order.id,
        amount: orderResult.order.amount,
        currency: orderResult.order.currency,
        receipt: orderResult.order.receipt,
      },
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      isMock: false, // Always false since we're using real payments
    });

  } catch (error) {
    console.error('Error in create-order API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 