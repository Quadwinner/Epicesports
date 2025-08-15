'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';

export default function RazorpayDebug() {
  const { data: session } = useSession();
  const [debugResult, setDebugResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const checkRazorpayConfig = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/debug/razorpay-config');
      const data = await response.json();
      setDebugResult(data);
    } catch (error) {
      setDebugResult({
        success: false,
        error: 'Failed to fetch debug information'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testPaymentOrder = async () => {
    if (!session) {
      alert('Please login first');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: 100, // ₹1
          tournamentId: 'test-tournament',
          teamName: 'Test Team',
          currency: 'INR'
        }),
      });

      const data = await response.json();
      setDebugResult({
        ...debugResult,
        paymentTest: data
      });
    } catch (error) {
      setDebugResult({
        ...debugResult,
        paymentTest: {
          success: false,
          error: 'Failed to create test order'
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-purple-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Razorpay Debug Console</h1>
        
        <div className="space-y-6">
          <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-4">Configuration Check</h2>
            <button
              onClick={checkRazorpayConfig}
              disabled={isLoading}
              className="px-6 py-3 bg-neon-blue text-white rounded-lg hover:bg-neon-blue/80 disabled:opacity-50"
            >
              {isLoading ? 'Checking...' : 'Check Razorpay Config'}
            </button>
          </div>

          <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-4">Payment Order Test</h2>
            <p className="text-gray-400 mb-4">
              {session ? `Logged in as: ${session.user?.email}` : 'Please login to test payment orders'}
            </p>
            <button
              onClick={testPaymentOrder}
              disabled={isLoading || !session}
              className="px-6 py-3 bg-neon-purple text-white rounded-lg hover:bg-neon-purple/80 disabled:opacity-50"
            >
              {isLoading ? 'Testing...' : 'Test Payment Order (₹1)'}
            </button>
          </div>

          {debugResult && (
            <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-6 border border-dark-700">
              <h2 className="text-xl font-semibold text-white mb-4">Debug Results</h2>
              <pre className="bg-dark-900 p-4 rounded-lg text-green-400 text-sm overflow-auto max-h-96">
                {JSON.stringify(debugResult, null, 2)}
              </pre>
            </div>
          )}
        </div>

        <div className="mt-8 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
          <h3 className="text-yellow-400 font-semibold mb-2">Debug Information:</h3>
          <ul className="text-yellow-300 text-sm space-y-1">
            <li>• This page helps debug Razorpay integration issues</li>
            <li>• Check if your API keys are properly configured</li>
            <li>• Test payment order creation without going through the full flow</li>
            <li>• Review error messages and configuration details</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
