import { NextRequest, NextResponse } from 'next/server';
import { createRazorpayOrder } from '@/lib/razorpay';

export async function GET(req: NextRequest) {
  try {
    console.log('=== Razorpay Debug Check ===');
    
    // Check environment variables
    const razorpayKeyId = process.env.RAZORPAY_KEY_ID?.trim();
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    const publicKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
    
    const configCheck = {
      hasKeyId: !!razorpayKeyId,
      hasKeySecret: !!razorpayKeySecret,
      hasPublicKey: !!publicKeyId,
      keyIdPrefix: razorpayKeyId?.substring(0, 12) || 'NOT_SET',
      keyIdLength: razorpayKeyId?.length || 0,
      publicKeyPrefix: publicKeyId?.substring(0, 12) || 'NOT_SET',
      publicKeyLength: publicKeyId?.length || 0,
      keysMatch: razorpayKeyId === publicKeyId,
      environment: process.env.NODE_ENV,
    };
    
    console.log('Config Check:', configCheck);
    
    // Test creating a small order
    if (razorpayKeyId && razorpayKeySecret) {
      try {
        const testOrder = await createRazorpayOrder({
          amount: 100, // ₹1 in paise
          currency: 'INR',
          receipt: `test_${Date.now()}`,
          notes: {
            test: 'true',
            purpose: 'debug_check'
          }
        });
        
        return NextResponse.json({
          success: true,
          config: configCheck,
          testOrder: {
            success: testOrder.success,
            orderId: testOrder.order?.id || 'FAILED',
            error: testOrder.error || null,
            isMock: testOrder.isMock || false,
          }
        });
      } catch (testError) {
        return NextResponse.json({
          success: false,
          config: configCheck,
          testOrder: {
            success: false,
            error: testError instanceof Error ? testError.message : 'Unknown test error'
          }
        });
      }
    } else {
      return NextResponse.json({
        success: false,
        config: configCheck,
        error: 'Razorpay credentials not properly configured'
      });
    }
    
  } catch (error) {
    console.error('Debug API error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        config: {
          hasKeyId: !!process.env.RAZORPAY_KEY_ID,
          hasKeySecret: !!process.env.RAZORPAY_KEY_SECRET,
          hasPublicKey: !!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        }
      },
      { status: 500 }
    );
  }
}
