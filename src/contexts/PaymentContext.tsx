
import React, { createContext, useContext, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { stripePromise } from '@/lib/stripe';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { getSalonOwnerPaymentDetails } from "@/lib/supabase/utils";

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
    console.log("=== PAYMENT CONTEXT: initiatePayment called ===");
    console.log("Payment params:", { amount, description, salonId, salonOwnerId });
    
    setIsProcessing(true);
    setError(null);
    
    try {
      // Extract and store user information in session storage as backup
      const userBackupInfo = {
        userEmail: session?.user?.email || profile?.email || null,
        userName: profile?.full_name || null
      };
      console.log("User backup info:", userBackupInfo);
      
      // Store payment info in session storage for the success page to retrieve
      const pendingBookingJson = sessionStorage.getItem('pendingBooking');
      if (pendingBookingJson) {
        const pendingBooking = JSON.parse(pendingBookingJson);
        // Merge the user backup info with the pending booking
        sessionStorage.setItem('pendingBooking', JSON.stringify({
          ...pendingBooking,
          ...userBackupInfo
        }));
        console.log("Updated pendingBooking with user info");
      }
      
      // Store last payment info
      sessionStorage.setItem('lastPayment', JSON.stringify({ 
        amount, 
        description,
        createdAt: new Date().toISOString()
      }));
      console.log("Stored lastPayment info in sessionStorage");
      
      // If we have a salonId, get the salon owner's Stripe account
      // This is required for the direct charge flow
      if (!salonId) {
        console.error("Missing salonId - required for payments");
        throw new Error("Salon ID is required for payments");
      }
      
      // Get salon owner's payment details
      console.log("Fetching salon owner payment details for salonId:", salonId);
      const paymentDetails = await getSalonOwnerPaymentDetails(salonId);
      console.log("Fetched payment details:", paymentDetails);
      
      if (!paymentDetails) {
        console.error("Could not retrieve payment details - null response");
        throw new Error("Could not retrieve payment details for this salon");
      }
      
      // If the salon owner hasn't connected their Stripe account yet
      if (!paymentDetails.stripe_account_id) {
        console.error("Salon owner has not connected a Stripe account");
        throw new Error("This salon owner has not set up their payment account yet");
      }
      
      // Debug the stripe account status
      console.log(`Stripe account status: ${paymentDetails.stripe_account_status}`);
      
      // Proceed with payment regardless of account status
      // Stripe will handle any issues with the account during checkout
      console.log(`Using Stripe Connect account for direct charge: ${paymentDetails.stripe_account_id}`);
      
      // Create payment session using our Edge Function with direct charge to salon owner
      console.log("Calling create-checkout-session edge function with params:", {
        amount,
        currency: "usd",
        description,
        stripeAccountId: paymentDetails.stripe_account_id
      });
      
      const { data, error: functionError } = await supabase.functions.invoke("create-checkout-session", {
        body: {
          amount,
          currency: "usd",
          description,
          successUrl: `${window.location.origin}/payment/success`,
          cancelUrl: `${window.location.origin}/payment/cancel`,
          stripeAccountId: paymentDetails.stripe_account_id
        },
      });

      if (functionError) {
        console.error("Edge function error:", functionError);
        throw new Error(functionError.message || "Failed to create payment session");
      }

      if (!data) {
        console.error("No data returned from payment service");
        throw new Error("No data returned from payment service");
      }
      
      if (data.error) {
        console.error("Payment service error:", data.error);
        throw new Error(data.error || data.message || "Error creating checkout session");
      }

      if (!data.url) {
        console.error("No checkout URL returned - invalid response:", data);
        throw new Error("No checkout URL returned from payment service");
      }

      console.log("Successfully created checkout session, redirecting to:", data.url);
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment processing failed';
      console.error('Payment error:', err);
      setError(errorMessage);
      toast({
        title: "Payment Error",
        description: errorMessage,
        variant: "destructive",
      });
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
