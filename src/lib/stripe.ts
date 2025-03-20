
import { loadStripe } from '@stripe/stripe-js';

// Replace with your actual publishable key from the Stripe dashboard
const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

if (!stripePublishableKey) {
  console.warn('Stripe publishable key is missing. Payments will not work.');
}

export const stripePromise = loadStripe(stripePublishableKey || '');

// Function to create a payment session for salon bookings
export async function createPaymentSession(data: {
  amount: number;
  currency: string;
  description: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const response = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create payment session');
  }

  return await response.json();
}
