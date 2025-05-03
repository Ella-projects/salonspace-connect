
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
    console.log("[Payment Context] ⭐️ initiatePayment called ⭐️");
    console.log("[Payment Context] Payment params:", { amount, description, salonId, salonOwnerId });
    
    setIsProcessing(true);
    setError(null);
    
    try {
      // Extract and store user information in session storage as backup
      const userBackupInfo = {
        userEmail: session?.user?.email || profile?.email || null,
        userName: profile?.full_name || null
      };
      console.log("[Payment Context] User info:", userBackupInfo);
      
      // Store payment info in session storage for the success page to retrieve
      const pendingBookingJson = sessionStorage.getItem('pendingBooking');
      if (pendingBookingJson) {
        const pendingBooking = JSON.parse(pendingBookingJson);
        // Merge the user backup info with the pending booking
        sessionStorage.setItem('pendingBooking', JSON.stringify({
          ...pendingBooking,
          ...userBackupInfo
        }));
        console.log("[Payment Context] Updated pendingBooking with user info");
      }
      
      // Store last payment info
      sessionStorage.setItem('lastPayment', JSON.stringify({ 
        amount, 
        description,
        createdAt: new Date().toISOString()
      }));
      console.log("[Payment Context] Stored lastPayment info in sessionStorage");
      
      // If we have a salonId, get the salon owner's Stripe account
      // This is required for the direct charge flow
      if (!salonId) {
        console.error("[Payment Context] ❌ Missing salonId - required for payments");
        throw new Error("Salon ID is required for payments");
      }
      
      // Get salon owner's payment details
      console.log("[Payment Context] Fetching salon owner payment details for salonId:", salonId);
      const paymentDetails = await getSalonOwnerPaymentDetails(salonId);
      console.log("[Payment Context] Payment details result:", paymentDetails ? "Found" : "Not found");
      
      if (!paymentDetails) {
        console.error("[Payment Context] ❌ Could not retrieve payment details - null response");
        throw new Error("Could not retrieve payment details for this salon");
      }
      
      // If the salon owner hasn't connected their Stripe account yet
      if (!paymentDetails.stripe_account_id) {
        console.error("[Payment Context] ❌ Salon owner has not connected a Stripe account");
        throw new Error("This salon owner has not set up their payment account yet. Please try another salon or contact the owner.");
      }
      
      // Debug the stripe account status
      console.log(`[Payment Context] Stripe account ID: ${paymentDetails.stripe_account_id}`);
      console.log(`[Payment Context] Stripe account status: ${paymentDetails.stripe_account_status || 'unknown'}`);
      
      // Calculate application fee (for display purposes only, actual calculation is done in edge function)
      const applicationFee = Math.round(amount * 0.1);
      const totalAmount = amount; // We continue passing only the base amount, the edge function will add the fee
      
      console.log("[Payment Context] Fee breakdown:", {
        baseAmount: amount,
        applicationFee,
        salonOwnerReceives: amount,
        platformFee: applicationFee
      });
      
      // Create payment session using our Edge Function with direct charge to salon owner
      console.log("[Payment Context] Calling create-checkout-session edge function with params:", {
        amount: totalAmount, // The edge function will add the application fee on top
        currency: "GBP",
        description,
        stripeAccountId: paymentDetails.stripe_account_id
      });
      
      const { data, error: functionError } = await supabase.functions.invoke("create-checkout-session", {
        body: {
          amount: totalAmount,
          currency: "GBP",
          description,
          successUrl: `${window.location.origin}/payment/success`,
          cancelUrl: `${window.location.origin}/payment/cancel`,
          stripeAccountId: paymentDetails.stripe_account_id
        },
      });

      if (functionError) {
        console.error("[Payment Context] ❌ Edge function error:", functionError);
        throw new Error(functionError.message || "Failed to create payment session");
      }

      if (!data) {
        console.error("[Payment Context] ❌ No data returned from payment service");
        throw new Error("No data returned from payment service");
      }
      
      if (data.error) {
        console.error("[Payment Context] ❌ Payment service error:", data.error);
        throw new Error(data.error || data.message || "Error creating checkout session");
      }

      if (!data.url) {
        console.error("[Payment Context] ❌ No checkout URL returned - invalid response:", data);
        throw new Error("No checkout URL returned from payment service");
      }

      console.log("[Payment Context] ✅ Successfully created checkout session, redirecting to:", data.url.substring(0, 50) + '...');
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment processing failed';
      console.error('[Payment Context] ❌ Payment error:', err);
      setError(errorMessage);
      toast({
        title: "Payment Error",
        description: errorMessage,
        variant: "destructive",
      });
      
      setIsProcessing(false); // Important: reset processing state on error
      throw err; // Rethrow for the component to handle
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
