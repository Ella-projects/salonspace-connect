
import { loadStripe } from '@stripe/stripe-js';
import { supabase } from "@/integrations/supabase/client";

// Hardcoded Stripe publishable key for demo purposes
const stripePublishableKey = 'pk_test_TYooMQauvdEDq54NiTphI7jx';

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
  // In a real app, this would call your backend
  // For demo purposes, we'll simulate a successful response
  return {
    clientSecret: 'demo_secret_' + Math.random().toString(36).substring(2, 15),
    id: 'demo_intent_' + Math.random().toString(36).substring(2, 15),
  };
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
    
    // For demo purposes only - in production, don't return fake data
    return {
      accountId,
      status: 'pending',
      detailsSubmitted: true,
      payoutsEnabled: false,
    };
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

// This function would be used in a real implementation with a backend
export async function createPaymentSession(data: {
  amount: number;
  currency: string;
  description: string;
  successUrl: string;
  cancelUrl: string;
}) {
  try {
    // In a production app, this would call your Supabase Edge Function
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }).catch(() => null);

    if (!response || !response.ok) {
      // If API call fails, use demo mode
      console.log('Using demo mode for payment session');
      return {
        sessionId: 'demo_session_' + Math.random().toString(36).substring(2, 15),
      };
    }

    return await response.json();
  } catch (error) {
    console.error('Payment session creation error:', error);
    
    // For demo purposes only - in production, don't return fake data
    return {
      sessionId: 'demo_session_' + Math.random().toString(36).substring(2, 15),
    };
  }
}
