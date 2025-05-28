import Razorpay from 'razorpay';

// Check if Razorpay credentials are available
const hasRazorpayCredentials = !!(
  process.env.RAZORPAY_KEY_ID && 
  process.env.RAZORPAY_KEY_SECRET
);

// Razorpay instance configuration
export const razorpay = hasRazorpayCredentials ? new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
}) : null;

// Payment order creation
export interface CreateOrderParams {
  amount: number; // Amount in paise (INR)
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export async function createRazorpayOrder(params: CreateOrderParams) {
  try {
    // Always require real Razorpay credentials - no mock payments
    if (!hasRazorpayCredentials || !razorpay) {
      console.error('Razorpay credentials not found. Real payment gateway required.');
      
      return {
        success: false,
        error: 'Razorpay credentials not configured. Please check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables.',
      };
    }

    // Validate the amount (should be in paise)
    if (!Number.isFinite(params.amount) || params.amount <= 0) {
      console.error('Invalid amount for Razorpay order:', params.amount);
      return {
        success: false,
        error: 'Invalid amount. Amount must be a positive number in paise.',
      };
    }

    console.log('Creating real Razorpay order with credentials:', {
      keyId: process.env.RAZORPAY_KEY_ID?.substring(0, 10) + '...',
      amount: params.amount,
      currency: params.currency
    });

    try {
      const order = await razorpay.orders.create({
        amount: params.amount, // Keep amount as is (should already be in paise)
        currency: params.currency || 'INR',
        receipt: params.receipt || `receipt_${Date.now()}`,
        notes: params.notes || {},
      });
      
      console.log('Razorpay order created successfully:', order.id);
      
      return {
        success: true,
        order,
        isMock: false,
      };
    } catch (razorpayError: any) {
      console.error('Razorpay API error:', razorpayError);
      
      let errorMessage = 'Unknown Razorpay error';
      
      // Handle specific Razorpay error codes
      if (razorpayError.statusCode === 401) {
        errorMessage = 'Razorpay authentication failed. Invalid API keys.';
      } else if (razorpayError.error && razorpayError.error.description) {
        errorMessage = razorpayError.error.description;
      } else if (razorpayError.message) {
        errorMessage = razorpayError.message;
      }
      
      return {
        success: false,
        error: errorMessage,
        statusCode: razorpayError.statusCode,
      };
    }
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Unknown error';
    if (error instanceof Error) {
      errorMessage = error.message;
      console.error('Detailed error:', errorMessage);
      
      // Check for common Razorpay errors
      if (errorMessage.includes('Invalid key') || errorMessage.includes('authentication')) {
        errorMessage = 'Invalid Razorpay API credentials. Please verify your RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.';
      } else if (errorMessage.includes('Network') || errorMessage.includes('ECONNREFUSED')) {
        errorMessage = 'Network error connecting to Razorpay. Please check your internet connection.';
      } else if (errorMessage.includes('Bad Request')) {
        errorMessage = 'Invalid request parameters sent to Razorpay. Please check the payment amount and details.';
      }
    }
    
    return {
      success: false,
      error: errorMessage,
    };
  }
}

// Verify payment signature - fixed
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  try {
    if (!hasRazorpayCredentials) {
      console.warn('Razorpay credentials not found. Cannot verify payment signature.');
      return false;
    }

    const crypto = require('crypto');
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    
    // Create the signature data as Razorpay expects it
    const hmac = crypto.createHmac('sha256', secret);
    const data = orderId + '|' + paymentId;
    hmac.update(data);
    const generatedSignature = hmac.digest('hex');
    
    console.log('Verifying signature:', {
      received: signature.substring(0, 10) + '...',
      generated: generatedSignature.substring(0, 10) + '...',
      matches: generatedSignature === signature
    });
    
    return generatedSignature === signature;
  } catch (error) {
    console.error('Error verifying payment signature:', error);
    return false;
  }
}

// Payment verification with Razorpay API - fixed
export async function verifyPayment(paymentId: string) {
  try {
    if (!hasRazorpayCredentials || !razorpay) {
      console.warn('Razorpay credentials not found. Cannot verify payment.');
      return {
        success: false,
        error: 'Razorpay not configured',
      };
    }

    console.log('Verifying payment with Razorpay API:', paymentId);
    
    // Fetch payment details from Razorpay
    const payment = await razorpay.payments.fetch(paymentId);
    
    console.log('Payment verification result:', {
      id: payment.id,
      status: payment.status,
      amount: payment.amount,
      method: payment.method
    });
    
    // Check payment status
    if (payment.status !== 'captured' && payment.status !== 'authorized') {
      return {
        success: false,
        error: `Payment not completed. Current status: ${payment.status}`,
        payment
      };
    }
    
    return {
      success: true,
      payment,
    };
  } catch (error) {
    console.error('Error verifying payment with Razorpay:', error);
    
    // Specific error handling for common Razorpay errors
    let errorMessage = 'Failed to verify payment';
    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Handle specific Razorpay error cases
      if (errorMessage.includes('no such payment')) {
        errorMessage = 'Payment not found. The payment ID may be invalid.';
      } else if (errorMessage.includes('auth')) {
        errorMessage = 'Authentication failed with Razorpay. Please check your API keys.';
      }
    }
    
    return {
      success: false,
      error: errorMessage,
    };
  }
}

// Refund payment
export async function refundPayment(
  paymentId: string,
  amount?: number, // Amount in paise, full refund if not specified
  notes?: Record<string, string>
) {
  try {
    if (!hasRazorpayCredentials || !razorpay) {
      console.warn('Razorpay credentials not found. Cannot process refund.');
      return {
        success: false,
        error: 'Razorpay not configured',
      };
    }

    const refund = await razorpay.payments.refund(paymentId, {
      amount,
      notes: notes || {},
    });
    
    return {
      success: true,
      refund,
    };
  } catch (error) {
    console.error('Error processing refund:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// Helper function to format amount for display
export function formatAmount(amountInPaise: number): string {
  return (amountInPaise / 100).toFixed(2);
}

// Helper function to get payment status description
export function getPaymentStatusDescription(status: string): string {
  const statusMap: Record<string, string> = {
    created: 'Payment initiated',
    authorized: 'Payment authorized',
    captured: 'Payment completed',
    refunded: 'Payment refunded',
    failed: 'Payment failed',
  };
  
  return statusMap[status] || status;
} 