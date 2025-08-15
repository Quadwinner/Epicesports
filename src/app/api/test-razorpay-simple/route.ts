import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    console.log('=== Simple Razorpay Test ===');
    
    // Check environment variables
    const envCheck = {
      hasKeyId: !!process.env.RAZORPAY_KEY_ID,
      hasKeySecret: !!process.env.RAZORPAY_KEY_SECRET,
      hasPublicKey: !!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      keyIdValue: process.env.RAZORPAY_KEY_ID?.substring(0, 15) + '...',
      nodeEnv: process.env.NODE_ENV,
    };

    console.log('Environment Check:', envCheck);

    // Try to import Razorpay
    let razorpayImportError = null;
    let razorpayInstance = null;

    try {
      const Razorpay = require('razorpay');
      console.log('Razorpay import successful');
      
      if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
        razorpayInstance = new Razorpay({
          key_id: process.env.RAZORPAY_KEY_ID.trim(),
          key_secret: process.env.RAZORPAY_KEY_SECRET.trim(),
        });
        console.log('Razorpay instance created successfully');
      }
    } catch (error) {
      razorpayImportError = error.message;
      console.error('Razorpay import/creation error:', error);
    }

    // Test creating a simple order
    let orderTest = null;
    if (razorpayInstance) {
      try {
        orderTest = await razorpayInstance.orders.create({
          amount: 100, // ₹1 in paise
          currency: 'INR',
          receipt: `test_${Date.now()}`,
          notes: {
            test: 'true'
          }
        });
        console.log('Test order created:', orderTest.id);
      } catch (orderError) {
        orderTest = {
          error: orderError.message,
          status: orderError.statusCode || 'unknown'
        };
        console.error('Order creation error:', orderError);
      }
    }

    return NextResponse.json({
      success: true,
      environment: envCheck,
      razorpayImport: razorpayImportError ? { error: razorpayImportError } : { success: true },
      razorpayInstance: !!razorpayInstance,
      orderTest: orderTest,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Test endpoint error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
