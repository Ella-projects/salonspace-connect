
import { loadStripe } from '@stripe/stripe-js';

// This should be your Stripe publishable key from the Stripe dashboard
// For development, you can use a test key that starts with 'pk_test_'
const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_TYooMQauvdEDq54NiTphI7jx';

// For production, you should ensure the key is actually set
if (!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY) {
  console.warn('⚠️ Stripe publishable key is missing. Set VITE_STRIPE_PUBLISHABLE_KEY in your environment variables.');
}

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

// Function to verify Stripe Connect account status
export async function verifyConnectAccount(accountId: string) {
  try {
    // In a production app, this would call your Supabase Edge Function
    const response = await fetch('/api/verify-connect-account', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ accountId }),
    }).catch(() => null);

    if (!response || !response.ok) {
      // If API call fails, use demo mode
      console.log('Using demo mode for account verification');
      return {
        accountId,
        status: 'pending',
        detailsSubmitted: true,
        payoutsEnabled: false,
      };
    }

    return await response.json();
  } catch (error) {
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
