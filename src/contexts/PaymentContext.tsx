
import React, { createContext, useContext, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { stripePromise } from '@/lib/stripe';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { getSalonOwnerPaymentDetails } from "@/lib/supabase";

interface PaymentContextProps {
  initiatePayment: (amount: number, description: string, salonId?: string, salonOwnerId?: string) => Promise<void>;
  isProcessing: boolean;
  error: string | null;
}

const PaymentContext = createContext<PaymentContextProps | undefined>(undefined);

export const PaymentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { session, profile } = useAuth();

  const initiatePayment = async (amount: number, description: string, salonId?: string, salonOwnerId?: string) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      // Extract and store user information in session storage as backup
      const userBackupInfo = {
        userEmail: session?.user?.email || profile?.email || null,
        userName: profile?.full_name || null
      };
      
      // Store payment info in session storage for the success page to retrieve
      const pendingBookingJson = sessionStorage.getItem('pendingBooking');
      if (pendingBookingJson) {
        const pendingBooking = JSON.parse(pendingBookingJson);
        // Merge the user backup info with the pending booking
        sessionStorage.setItem('pendingBooking', JSON.stringify({
          ...pendingBooking,
          ...userBackupInfo
        }));
      }
      
      // Store last payment info
      sessionStorage.setItem('lastPayment', JSON.stringify({ 
        amount, 
        description,
        createdAt: new Date().toISOString()
      }));
      
      // If we have a salonId and salonOwnerId, try to get the salon owner's Stripe account
      let stripeAccountId = null;
      if (salonId) {
        try {
          // Get salon owner's payment details
          const paymentDetails = await getSalonOwnerPaymentDetails(salonId);
          if (paymentDetails?.stripe_account_id && paymentDetails.stripe_account_status === 'active') {
            console.log(`Found active Stripe account for salon owner: ${paymentDetails.stripe_account_id}`);
            stripeAccountId = paymentDetails.stripe_account_id;
          } else {
            console.log('Salon owner does not have an active Stripe account');
          }
        } catch (err) {
          console.error('Error retrieving salon owner payment details:', err);
          // Continue with standard checkout if we can't get the Stripe account
        }
      }
      
      // Create payment session using our Edge Function
      const { data, error: functionError } = await supabase.functions.invoke("create-checkout-session", {
        body: {
          amount,
          currency: "usd",
          description,
          successUrl: `${window.location.origin}/payment/success`,
          cancelUrl: `${window.location.origin}/payment/cancel`,
          // Include the stripeAccountId if available
          stripeAccountId: stripeAccountId
        },
      });

      if (functionError) {
        throw new Error(functionError.message || "Failed to create payment session");
      }

      if (!data?.url) {
        throw new Error("No checkout URL returned from payment service");
      }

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
