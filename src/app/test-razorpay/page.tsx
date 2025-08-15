'use client';

import { useState } from 'react';

export default function QuickRazorpayTest() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testBackend = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/test-razorpay-simple');
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({ error: 'Failed to test backend' });
    } finally {
      setLoading(false);
    }
  };

  const testPaymentButton = () => {
    try {
      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_R5lfNHjRUvuYl3',
          amount: 100, // ₹1 in paise
          currency: 'INR',
          name: 'EpicEsports Test',
          description: 'Test Payment',
          handler: function (response: any) {
            console.log('Payment Success:', response);
            setResult({
              type: 'payment_success',
              paymentId: response.razorpay_payment_id,
              success: true
            });
          },
          modal: {
            ondismiss: function() {
              console.log('Payment modal dismissed');
              setResult({ type: 'payment_dismissed' });
            }
          },
          theme: {
            color: '#F97316'
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (response: any) {
          console.error('Payment Failed:', response.error);
          setResult({
            type: 'payment_failed',
            error: response.error,
            success: false
          });
        });
        rzp.open();
      };
      script.onerror = () => {
        setResult({ error: 'Failed to load Razorpay script' });
      };
      document.body.appendChild(script);
    } catch (error) {
      setResult({ error: 'Error setting up payment' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-purple-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Quick Razorpay Test</h1>
        
        <div className="space-y-6">
          <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-4">Backend Test</h2>
            <button
              onClick={testBackend}
              disabled={loading}
              className="px-6 py-3 bg-neon-blue text-white rounded-lg hover:bg-neon-blue/80 disabled:opacity-50"
            >
              {loading ? 'Testing...' : 'Test Backend Razorpay'}
            </button>
          </div>

          <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-4">Frontend Payment Test</h2>
            <button
              onClick={testPaymentButton}
              className="px-6 py-3 bg-neon-purple text-white rounded-lg hover:bg-neon-purple/80"
            >
              Test Payment Button (₹1)
            </button>
          </div>

          {result && (
            <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
              <h2 className="text-xl font-semibold text-white mb-4">Test Results</h2>
              <pre className="bg-dark-900 p-4 rounded-lg text-green-400 text-sm overflow-auto max-h-96 whitespace-pre-wrap">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </div>

        <div className="mt-8 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <h3 className="text-blue-400 font-semibold mb-2">Current Environment:</h3>
          <ul className="text-blue-300 text-sm space-y-1">
            <li>• <strong>Key ID:</strong> {process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'Not set'}</li>
            <li>• <strong>Environment:</strong> {process.env.NODE_ENV}</li>
            <li>• <strong>Server:</strong> Running on port 3004</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
