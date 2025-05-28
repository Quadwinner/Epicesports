import { useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  image?: string;
  order_id: string;
  handler: (response: any) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

interface UseRazorpayParams {
  onSuccess?: (paymentData: any) => void;
  onError?: (error: string) => void;
  onDismiss?: () => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const useRazorpay = ({ onSuccess, onError, onDismiss }: UseRazorpayParams = {}) => {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  // Load Razorpay script
  const loadRazorpayScript = useCallback(() => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        setIsScriptLoaded(true);
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        setIsScriptLoaded(true);
        resolve(true);
      };
      script.onerror = () => {
        console.error('Failed to load Razorpay script');
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }, []);

  // Create payment order
  const createOrder = useCallback(async (orderData: {
    amount: number;
    tournamentId: string;
    teamName: string;
    currency?: string;
  }) => {
    try {
      console.log('Creating payment order with data:', {
        amount: orderData.amount,
        tournamentId: orderData.tournamentId.substring(0, 8) + '...',
      });
      
      const response = await axios.post('/api/payment/create-order', orderData);
      console.log('Order creation response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating order:', error);
      
      // Add more specific error information
      let errorMessage = 'Failed to create payment order';
      if (error.response) {
        // Server responded with a non-2xx status
        errorMessage = error.response.data?.error || 
                      error.response.data?.details || 
                      `Server error: ${error.response.status}`;
        console.error('Server error details:', error.response.data);
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'No response from payment server. Please check your internet connection.';
      } else {
        // Request setup error
        errorMessage = error.message || errorMessage;
      }
      
      throw new Error(errorMessage);
    }
  }, []);

  // Verify payment
  const verifyPayment = useCallback(async (paymentData: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    registrationId: string;
  }) => {
    try {
      console.log('Verifying payment with data:', {
        orderId: paymentData.razorpay_order_id,
        paymentId: paymentData.razorpay_payment_id,
        registrationId: paymentData.registrationId,
      });
      
      const response = await axios.post('/api/payment/verify', paymentData);
      console.log('Payment verification response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error verifying payment:', error);
      
      // Add more specific error information
      let errorMessage = 'Failed to verify payment';
      if (error.response) {
        errorMessage = error.response.data?.error || 
                      error.response.data?.details || 
                      `Server error: ${error.response.status}`;
        console.error('Server error details:', error.response.data);
      } else if (error.request) {
        errorMessage = 'No response from payment server. Please check your internet connection.';
      } else {
        errorMessage = error.message || errorMessage;
      }
      
      throw new Error(errorMessage);
    }
  }, []);

  // Cancel registration if payment fails
  const cancelRegistration = useCallback(async (registrationId: string) => {
    try {
      console.log('Cancelling registration due to payment failure:', registrationId);
      const response = await axios.post(`/api/tournaments/registration/${registrationId}/cancel`, {
        reason: 'payment_failed'
      });
      console.log('Registration cancelled:', response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to cancel registration:', error);
      // Don't throw here, we don't want to fail the entire flow if cancellation fails
    }
  }, []);

  // Make payment
  const makePayment = useCallback(async (paymentParams: {
    amount: number;
    tournamentId: string;
    teamName: string;
    registrationId: string;
    description?: string;
    currency?: string;
  }) => {
    if (!session?.user) {
      onError?.('Please login to make payment');
      return;
    }

    setIsLoading(true);

    try {
      // Load Razorpay script
      console.log('Loading Razorpay script...');
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Failed to load Razorpay script');
      }
      console.log('Razorpay script loaded successfully');

      // Create order - always attempt real Razorpay order
      console.log('Creating payment order...');
      const orderResponse = await createOrder({
        amount: paymentParams.amount,
        tournamentId: paymentParams.tournamentId,
        teamName: paymentParams.teamName,
        currency: paymentParams.currency || 'INR',
      });

      if (!orderResponse.success) {
        throw new Error(orderResponse.error || 'Failed to create order');
      }

      console.log('Razorpay order created:', orderResponse.order.id);

      // Configure Razorpay options
      const options: RazorpayOptions = {
        key: orderResponse.key_id,
        amount: orderResponse.order.amount,
        currency: orderResponse.order.currency,
        name: 'EpicEsports India',
        description: paymentParams.description || `Tournament Registration - ${paymentParams.teamName}`,
        image: '/images/logo.png', // Add your logo path
        order_id: orderResponse.order.id,
        handler: async (response: any) => {
          try {
            console.log('Payment successful, verifying...', response);
            
            // Verify payment
            const verificationResult = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              registrationId: paymentParams.registrationId,
            });

            if (verificationResult.success) {
              console.log('Payment verification successful');
              onSuccess?.(verificationResult);
            } else {
              console.error('Payment verification failed:', verificationResult.error);
              // Try to cancel the registration if verification fails
              await cancelRegistration(paymentParams.registrationId);
              onError?.(verificationResult.error || 'Payment verification failed');
            }
          } catch (verifyError) {
            console.error('Payment verification error:', verifyError);
            // Try to cancel the registration if verification throws an error
            await cancelRegistration(paymentParams.registrationId);
            onError?.('Payment verification failed');
          } finally {
            setIsLoading(false);
          }
        },
        prefill: {
          name: session.user.name || '',
          email: session.user.email || '',
          contact: '', // Add phone if available in session
        },
        notes: {
          tournamentId: paymentParams.tournamentId,
          teamName: paymentParams.teamName,
          userId: session.user.id || session.user.email || '',
        },
        theme: {
          color: '#F97316', // Orange color matching your theme
        },
        modal: {
          ondismiss: () => {
            console.log('Payment modal dismissed');
            
            // Try to cancel the registration if user dismisses the payment
            cancelRegistration(paymentParams.registrationId).catch(err => {
              console.error('Error cancelling registration on dismiss:', err);
            });
            
            onDismiss?.();
            setIsLoading(false);
          },
        },
      };

      console.log('Opening Razorpay checkout with options:', {
        key: options.key,
        amount: options.amount,
        currency: options.currency,
        order_id: options.order_id
      });

      // Create and open Razorpay checkout
      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      console.error('Payment error:', error);
      
      // Try to cancel the registration if payment setup fails
      if (paymentParams.registrationId) {
        await cancelRegistration(paymentParams.registrationId).catch(err => {
          console.error('Error cancelling registration after payment error:', err);
        });
      }
      
      onError?.(error instanceof Error ? error.message : 'Payment failed');
      setIsLoading(false);
    }
  }, [session, loadRazorpayScript, createOrder, verifyPayment, cancelRegistration, onSuccess, onError, onDismiss]);

  return {
    makePayment,
    isLoading,
    isScriptLoaded,
  };
}; 