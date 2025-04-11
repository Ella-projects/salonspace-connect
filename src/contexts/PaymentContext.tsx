
import React, { createContext, useContext, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { stripePromise } from '@/lib/stripe';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";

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
      console.log("Starting payment process for amount:", amount, "description:", description);
      
      // Store payment info in session storage for the success page to retrieve
      sessionStorage.setItem('lastPayment', JSON.stringify({ 
        amount, 
        description,
        createdAt: new Date().toISOString()
      }));
      
      // Create payment session using our Edge Function
      const { data, error: functionError } = await supabase.functions.invoke("create-checkout-session", {
        body: {
          amount,
          currency: "usd",
          description,
          successUrl: `${window.location.origin}/payment/success`,
          cancelUrl: `${window.location.origin}/payment/cancel`,
        },
      });

      if (functionError) {
        console.error("Function error:", functionError);
        throw new Error(functionError.message || "Failed to create payment session");
      }

      if (!data?.url) {
        console.error("No checkout URL returned");
        throw new Error("No checkout URL returned from payment service");
      }

      console.log("Payment session created, redirecting to:", data.url);
      
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment processing failed';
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
