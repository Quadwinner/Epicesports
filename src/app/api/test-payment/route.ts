import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log('Test payment request:', body);

    // Mock successful payment verification for testing
    const mockResponse = {
      success: true,
      paymentId: `pay_test_${Date.now()}`,
      orderId: body.orderId || `order_test_${Date.now()}`,
      signature: `sig_test_${Date.now()}`,
      status: 'captured',
      amount: body.amount || 100,
      currency: 'INR',
      message: 'Test payment successful (mock)',
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(mockResponse);

  } catch (error) {
    console.error('Test payment API error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
