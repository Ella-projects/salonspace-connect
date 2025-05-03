
import { loadStripe } from '@stripe/stripe-js';
import { supabase } from "@/integrations/supabase/client";

// Hardcoded Stripe publishable key for demo purposes
const stripePublishableKey = 'pk_test_51RKTtOCA0JqZpUdsxnHPghNbQ9C6RGFdg6wMs58kN4tZr5JiE6yjOtIgkiqJ2vHl3OJ1lL2aDIJvCAVX94XQthtM00UJFmr2Ie';

// Initialize Stripe with error handling
let stripePromiseInstance;
try {
  stripePromiseInstance = loadStripe(stripePublishableKey);
} catch (error) {
  console.error('Failed to initialize Stripe:', error);
  stripePromiseInstance = null;
}

export const stripePromise = stripePromiseInstance;

// Function to create a payment session for salon bookings
export async function createPaymentIntent(data: {
  amount: number;
  currency: string;
  description: string;
}) {
  // This function is replaced by direct calls to the create-checkout-session edge function
  throw new Error('createPaymentIntent is deprecated. Use direct Stripe Connect charges instead.');
}

// Function to create a Stripe Connect account
export async function createConnectAccount(data: {
  userId: string;
  email: string;
  name?: string;
  redirectUrl: string;
}) {
  try {
    const { data: response, error } = await supabase.functions.invoke("create-connect-account", {
      body: data,
    });

    if (error) {
      console.error('Error from edge function:', error);
      throw new Error(`Edge function error: ${error.message}`);
    }
    
    // Handle API-level errors returned by the edge function
    if (response && !response.success) {
      console.error('API error:', response.error, response.errorDetails);
      throw new Error(response.error || 'Failed to create Stripe Connect account');
    }
    
    return response;
  } catch (error: any) {
    console.error('Error creating Connect account:', error);
    throw error;
  }
}

// Function to verify Stripe Connect account status
export async function verifyConnectAccount(accountId: string) {
  try {
    // Call our Supabase Edge Function
    const { data: response, error } = await supabase.functions.invoke("check-connect-account", {
      body: { accountId },
    });

    if (error) {
      console.error('Edge function error:', error);
      throw new Error(`Edge function error: ${error.message}`);
    }
    
    if (!response || !response.accountId) {
      throw new Error('Invalid response from account verification');
    }
    
    return response;
  } catch (error: any) {
    console.error('Account verification error:', error);
    throw new Error('Failed to verify Stripe Connect account');
  }
}

// Function to handle OAuth redirect from Stripe
export async function handleStripeOAuthRedirect(code: string, redirectUri: string) {
  try {
    const { data: response, error } = await supabase.functions.invoke("check-connect-account", {
      body: { code, redirectUri },
    });

    if (error) {
      console.error('Edge function error:', error);
      throw new Error(`Edge function error: ${error.message}`);
    }
    
    if (!response || !response.accountId) {
      throw new Error('Invalid response from OAuth exchange');
    }
    
    return response;
  } catch (error: any) {
    console.error('OAuth redirect handling error:', error);
    throw error;
  }
}

// Create payment session using Edge Function (always direct charge)
export async function createPaymentSession(data: {
  amount: number;
  currency: string;
  description: string;
  successUrl: string;
  cancelUrl: string;
  stripeAccountId: string;
  dateRange?: {
    from?: string;
    to?: string;
    dayCount?: number;
  };
}) {
  if (!data.stripeAccountId) {
    throw new Error('Stripe account ID is required for direct payments');
  }
  
  try {
    const { data: response, error } = await supabase.functions.invoke("create-checkout-session", {
      body: {
        ...data,
        currency: data.currency || "GBP" // Ensure GBP is the default currency
      },
    });

    if (error) {
      throw new Error(`Edge function error: ${error.message}`);
    }

    if (!response?.url) {
      throw new Error('No checkout URL returned from payment service');
    }

    return response;
  } catch (error: any) {
    console.error('Payment session creation error:', error);
    throw error;
  }
}
