
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { amount, currency, description, successUrl, cancelUrl, stripeAccountId } = await req.json();

    // Initialize Stripe with the secret key from environment variables
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });

    // Define checkout session configuration
    const sessionConfig = {
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: currency || "usd",
            product_data: {
              name: description || "Salon Booking",
            },
            unit_amount: amount, // amount in cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
    };

    // If a stripeAccountId is provided, we're doing a direct charge to the salon owner
    if (stripeAccountId) {
      console.log(`Creating direct charge to Stripe account: ${stripeAccountId}`);
      
      // Calculate platform fee (10% of the amount)
      const applicationFeeAmount = Math.round(amount * 0.1);
      
      // Add application_fee_amount for platform fee
      Object.assign(sessionConfig, {
        payment_intent_data: {
          application_fee_amount: applicationFeeAmount, // 10% fee
        }
      });
      
      // Create checkout session with Stripe-Account header for direct charge
      const session = await stripe.checkout.sessions.create(
        sessionConfig, 
        {
          stripeAccount: stripeAccountId
        }
      );

      // Return the session ID to the client
      return new Response(JSON.stringify({ sessionId: session.id, url: session.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    } else {
      // Standard checkout flow without direct charge
      console.log("Creating standard checkout session (no connected account)");
      
      // Create a checkout session without Stripe-Account header
      const session = await stripe.checkout.sessions.create(sessionConfig);

      // Return the session ID to the client
      return new Response(JSON.stringify({ sessionId: session.id, url: session.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }
  } catch (error) {
    console.error("Error creating checkout session:", error);
    
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
