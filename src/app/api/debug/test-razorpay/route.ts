import { NextRequest, NextResponse } from 'next/server';
import { razorpay } from '@/lib/razorpay';

/**
 * Debug endpoint to test Razorpay configuration and connectivity
 */
export async function GET(req: NextRequest) {
  try {
    console.log('Testing Razorpay configuration...');
    
    // Check environment variables
    const hasKeyId = !!process.env.RAZORPAY_KEY_ID;
    const hasKeySecret = !!process.env.RAZORPAY_KEY_SECRET;
    const keyIdPartial = process.env.RAZORPAY_KEY_ID?.substring(0, 8) + '***';
    
    console.log('Environment check:', {
      hasKeyId,
      hasKeySecret,
      keyIdPartial,
      razorpayInstance: !!razorpay
    });

    if (!hasKeyId || !hasKeySecret) {
      return NextResponse.json({
        success: false,
        error: 'Razorpay credentials missing',
        details: {
          hasKeyId,
          hasKeySecret,
          message: 'Please check your .env.local file for RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET'
        }
      });
    }

    if (!razorpay) {
      return NextResponse.json({
        success: false,
        error: 'Razorpay instance not created',
        details: {
          message: 'Razorpay SDK failed to initialize'
        }
      });
    }

    // Test creating a small test order
    try {
      console.log('Testing order creation...');
      const testOrder = await razorpay.orders.create({
        amount: 100, // ₹1 in paise
        currency: 'INR',
        receipt: `test_${Date.now()}`,
        notes: {
          test: 'true',
          purpose: 'razorpay_connection_test'
        }
      });

      console.log('Test order created successfully:', testOrder.id);

      return NextResponse.json({
        success: true,
        message: 'Razorpay is working correctly',
        testOrder: {
          id: testOrder.id,
          amount: testOrder.amount,
          currency: testOrder.currency,
          status: testOrder.status
        },
        config: {
          keyIdPartial,
          hasCredentials: true
        }
      });

    } catch (orderError) {
      console.error('Error creating test order:', orderError);
      
      return NextResponse.json({
        success: false,
        error: 'Failed to create test order',
        details: {
          message: orderError instanceof Error ? orderError.message : 'Unknown error',
          type: 'ORDER_CREATION_FAILED',
          config: {
            keyIdPartial,
            hasCredentials: true
          }
        }
      });
    }

  } catch (error) {
    console.error('Error in Razorpay test:', error);
    return NextResponse.json({
      success: false,
      error: 'Test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
} 