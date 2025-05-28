import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

/**
 * Debug endpoint to test Razorpay configuration and connectivity
 */
export async function GET(req: NextRequest) {
  try {
    console.log('=== Razorpay Test API Called ===');
    
    // Check for Razorpay credentials
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    
    if (!keyId || !keySecret) {
      console.error('Razorpay credentials not found in environment variables');
      return NextResponse.json({
        success: false,
        error: 'Razorpay credentials not configured',
        details: {
          RAZORPAY_KEY_ID: keyId ? 'Present' : 'Missing',
          RAZORPAY_KEY_SECRET: keySecret ? 'Present' : 'Missing',
          NEXT_PUBLIC_RAZORPAY_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ? 'Present' : 'Missing'
        }
      });
    }
    
    // Show partial key ID for verification without exposing full key
    const keyIdPartial = keyId.substring(0, 6) + '...' + keyId.substring(keyId.length - 4);
    
    // Initialize Razorpay
    console.log('Initializing Razorpay with key:', keyIdPartial);
    
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });
    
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