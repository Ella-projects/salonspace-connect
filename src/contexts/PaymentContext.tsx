
import React, { createContext, useContext, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { stripePromise, createPaymentSession } from '@/lib/stripe';
import { useToast } from '@/hooks/use-toast';

interface PaymentContextProps {
  initiatePayment: (amount: number, description: string) => Promise<void>;
  isProcessing: boolean;
  error: string | null;
}

const PaymentContext = createContext<PaymentContextProps | undefined>(undefined);

export const PaymentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const initiatePayment = async (amount: number, description: string) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      // In a production app with a backend, this would create a real Stripe Checkout session
      const { sessionId } = await createPaymentSession({
        amount,
        currency: 'usd',
        description,
        successUrl: `${window.location.origin}/payment/success`,
        cancelUrl: `${window.location.origin}/payment/cancel`,
      });

      // Redirect to Stripe Checkout
      const stripe = await stripePromise;
      if (stripe) {
        // For demo purposes, simulate redirect
        if (sessionId.startsWith('demo_')) {
          toast({
            title: "Demo Mode",
            description: "In a real app, you would be redirected to Stripe Checkout. For demo purposes, we'll simulate a successful payment.",
          });
          
          // Simulate a delay then redirect to success page
          setTimeout(() => {
            window.location.href = `${window.location.origin}/payment/success`;
          }, 2000);
          return;
        }
        
        // In a real implementation with a backend:
        const { error } = await stripe.redirectToCheckout({ sessionId });
        if (error) {
          setError(error.message || 'Payment failed');
          toast({
            title: "Payment Error",
            description: error.message || "Failed to redirect to checkout",
            variant: "destructive",
          });
        }
      }
    } catch (err) {
      const errorMessage = typeof err === 'string' ? err : 'Payment processing failed';
      setError(errorMessage);
      toast({
        title: "Payment Error",
        description: errorMessage,
        variant: "destructive",
      });
      console.error('Payment error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const value = {
    initiatePayment,
    isProcessing,
    error,
  };

  return (
    <PaymentContext.Provider value={value}>
      <Elements stripe={stripePromise}>
        {children}
      </Elements>
    </PaymentContext.Provider>
  );
};

export const usePayment = () => {
  const context = useContext(PaymentContext);
  if (context === undefined) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};
