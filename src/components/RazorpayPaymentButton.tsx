'use client';

import { useEffect } from 'react';

interface RazorpayPaymentButtonProps {
  paymentButtonId: string;
  amount?: number;
  currency?: string;
  description?: string;
  className?: string;
}

export default function RazorpayPaymentButton({
  paymentButtonId,
  amount,
  currency = 'INR',
  description,
  className = ''
}: RazorpayPaymentButtonProps) {
  
  useEffect(() => {
    // Load Razorpay payment button script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/payment-button.js';
    script.async = true;
    script.setAttribute('data-payment_button_id', paymentButtonId);
    
    // Add custom attributes if provided
    if (amount) {
      script.setAttribute('data-amount', amount.toString());
    }
    if (currency) {
      script.setAttribute('data-currency', currency);
    }
    if (description) {
      script.setAttribute('data-description', description);
    }

    // Find the container and append the script
    const container = document.getElementById(`razorpay-button-${paymentButtonId}`);
    if (container) {
      container.appendChild(script);
    }

    // Cleanup function
    return () => {
      if (container && script.parentNode) {
        container.removeChild(script);
      }
    };
  }, [paymentButtonId, amount, currency, description]);

  return (
    <div 
      id={`razorpay-button-${paymentButtonId}`}
      className={`razorpay-payment-button ${className}`}
    >
      {/* Razorpay button will be injected here */}
    </div>
  );
}

// Alternative component for custom styled button
interface CustomRazorpayButtonProps {
  paymentButtonId: string;
  amount?: number;
  currency?: string;
  description?: string;
  buttonText?: string;
  className?: string;
  onSuccess?: (response: any) => void;
  onError?: (error: any) => void;
}

export function CustomRazorpayButton({
  paymentButtonId,
  amount,
  currency = 'INR',
  description,
  buttonText = 'Pay Now',
  className = '',
  onSuccess,
  onError
}: CustomRazorpayButtonProps) {
  
  const handlePayment = () => {
    // Load Razorpay script if not already loaded
    if (!window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => initializePayment();
      document.body.appendChild(script);
    } else {
      initializePayment();
    }
  };

  const initializePayment = () => {
    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: amount || 100000, // Default ₹1000 in paise
      currency: currency,
      name: 'EpicEsports India',
      description: description || 'Tournament Registration',
      image: '/images/logo.png',
      payment_button_id: paymentButtonId,
      handler: function (response: any) {
        console.log('Payment successful:', response);
        onSuccess?.(response);
      },
      modal: {
        ondismiss: function() {
          console.log('Payment modal dismissed');
        }
      },
      theme: {
        color: '#F97316'
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        console.error('Payment failed:', response.error);
        onError?.(response.error);
      });
      rzp.open();
    } catch (error) {
      console.error('Error initializing Razorpay:', error);
      onError?.(error);
    }
  };

  return (
    <button
      onClick={handlePayment}
      className={`px-6 py-3 bg-gradient-to-r from-neon-blue to-neon-purple text-white font-medium rounded-lg hover:from-neon-blue/80 hover:to-neon-purple/80 focus:outline-none focus:ring-2 focus:ring-neon-blue transition-all duration-200 ${className}`}
    >
      {buttonText}
    </button>
  );
}

// Type declaration for Razorpay
declare global {
  interface Window {
    Razorpay: any;
  }
}
