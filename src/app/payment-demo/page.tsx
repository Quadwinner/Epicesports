'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import RazorpayPaymentButton, { CustomRazorpayButton } from '@/components/RazorpayPaymentButton';
import Link from 'next/link';

export default function PaymentButtonDemo() {
  const { data: session } = useSession();
  const [paymentResult, setPaymentResult] = useState<any>(null);

  const handlePaymentSuccess = (response: any) => {
    console.log('Payment successful:', response);
    setPaymentResult({
      success: true,
      paymentId: response.razorpay_payment_id,
      signature: response.razorpay_signature,
      orderId: response.razorpay_order_id,
    });
  };

  const handlePaymentError = (error: any) => {
    console.error('Payment failed:', error);
    setPaymentResult({
      success: false,
      error: error.description || error.message || 'Payment failed',
    });
  };

  const paymentButtonId = process.env.NEXT_PUBLIC_RAZORPAY_PAYMENT_BUTTON_ID || 'pl_R5lYlQIFNwVwND';

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-purple-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Razorpay <span className="text-gradient bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">Payment Demo</span>
          </h1>
          <p className="text-gray-400">
            Testing Razorpay payment integration with live keys
          </p>
        </div>

        {!session && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
            <p className="text-yellow-400">
              Please <Link href="/login" className="text-neon-blue hover:underline">login</Link> to test payments
            </p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Standard Razorpay Button */}
          <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-4">Standard Payment Button</h2>
            <p className="text-gray-400 mb-6">
              This uses the standard Razorpay payment button with your payment button ID
            </p>
            
            <div className="mb-4">
              <strong className="text-white">Payment Button ID:</strong>
              <code className="text-neon-blue ml-2 bg-dark-700 px-2 py-1 rounded text-sm">
                {paymentButtonId}
              </code>
            </div>

            <RazorpayPaymentButton
              paymentButtonId={paymentButtonId}
              amount={100000} // ₹1000 in paise
              currency="INR"
              description="Tournament Registration Fee"
              className="w-full"
            />
          </div>

          {/* Custom Styled Button */}
          <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-4">Custom Styled Button</h2>
            <p className="text-gray-400 mb-6">
              Custom button with our design that triggers Razorpay checkout
            </p>

            <div className="space-y-4">
              <CustomRazorpayButton
                paymentButtonId={paymentButtonId}
                amount={50000} // ₹500 in paise
                currency="INR"
                description="Custom Payment Test"
                buttonText="Pay ₹500 with Custom Button"
                className="w-full"
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
              />

              <CustomRazorpayButton
                paymentButtonId={paymentButtonId}
                amount={100000} // ₹1000 in paise
                currency="INR"
                description="Tournament Entry Fee"
                buttonText="Pay ₹1000 Tournament Fee"
                className="w-full"
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
              />
            </div>
          </div>
        </div>

        {/* Payment Result */}
        {paymentResult && (
          <div className="mt-6 bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-4">Payment Result</h2>
            <div className={`p-4 rounded-lg ${
              paymentResult.success 
                ? 'bg-green-500/10 border border-green-500/30' 
                : 'bg-red-500/10 border border-red-500/30'
            }`}>
              <pre className={`text-sm overflow-auto ${
                paymentResult.success ? 'text-green-400' : 'text-red-400'
              }`}>
                {JSON.stringify(paymentResult, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Configuration Info */}
        <div className="mt-6 bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
          <h2 className="text-xl font-semibold text-white mb-4">Current Configuration</h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <strong className="text-neon-blue">Environment:</strong>
              <span className="text-white ml-2">{process.env.NODE_ENV}</span>
            </div>
            <div>
              <strong className="text-neon-blue">Public Key Prefix:</strong>
              <span className="text-white ml-2">
                {process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.substring(0, 12) || 'Not set'}...
              </span>
            </div>
            <div>
              <strong className="text-neon-blue">Button ID:</strong>
              <span className="text-white ml-2">{paymentButtonId}</span>
            </div>
            <div>
              <strong className="text-neon-blue">User:</strong>
              <span className="text-white ml-2">
                {session?.user?.email || 'Not logged in'}
              </span>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <h3 className="text-blue-400 font-semibold mb-2">Setup Instructions:</h3>
          <ol className="text-blue-300 text-sm space-y-1 list-decimal list-inside">
            <li>Replace the test keys in .env.local with your live Razorpay keys</li>
            <li>Update RAZORPAY_PAYMENT_BUTTON_ID with your actual payment button ID</li>
            <li>Test with small amounts first (₹1-10)</li>
            <li>Verify webhooks are properly configured in Razorpay dashboard</li>
            <li>Monitor payment success/failure rates</li>
          </ol>
        </div>

        <div className="mt-6 text-center">
          <Link 
            href="/debug/razorpay"
            className="text-neon-blue hover:text-neon-purple transition-colors"
          >
            ← Go to Razorpay Debug Console
          </Link>
        </div>
      </div>
    </div>
  );
}
