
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

    // Validate required parameters
    if (!amount || !successUrl || !cancelUrl || !stripeAccountId) {
      return new Response(
        JSON.stringify({ 
          error: "Missing required parameters", 
          details: "amount, successUrl, cancelUrl, and stripeAccountId are required" 
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Initialize Stripe with the secret key from environment variables
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });

    console.log(`Creating direct charge to Stripe account: ${stripeAccountId}`);
    
    // Calculate platform fee (10% of the amount)
    const applicationFeeAmount = Math.round(amount * 0.1);
    
    // Define checkout session configuration for direct charge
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
      payment_intent_data: {
        application_fee_amount: applicationFeeAmount, // 10% fee
      }
    };
    
    try {
      // Create checkout session with Stripe-Account header for direct charge
      const session = await stripe.checkout.sessions.create(
        sessionConfig, 
        {
          stripeAccount: stripeAccountId
        }
      );

      // Return the session ID and URL to the client
      return new Response(JSON.stringify({ sessionId: session.id, url: session.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    } catch (stripeError) {
      console.error("Stripe error:", stripeError);
      return new Response(
        JSON.stringify({ 
          error: "Stripe error", 
          message: stripeError.message,
          code: stripeError.code || stripeError.type,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        }
      );
    }
  } catch (error) {
    console.error("Error creating checkout session:", error);
    
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
