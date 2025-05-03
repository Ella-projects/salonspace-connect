
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  console.log("=== CREATE-CHECKOUT-SESSION Edge Function Started ===");
  
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const requestBody = await req.json();
    console.log("Request body:", requestBody);
    
    const { amount, currency, description, successUrl, cancelUrl, stripeAccountId } = requestBody;

    // Validate required parameters
    if (!amount || !successUrl || !cancelUrl || !stripeAccountId) {
      console.error("Missing required parameters", { amount, successUrl, cancelUrl, stripeAccountId });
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

    // Check if we have a Stripe secret key
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeSecretKey) {
      console.error("STRIPE_SECRET_KEY not set in environment");
      return new Response(
        JSON.stringify({ 
          error: "Stripe is not configured", 
          details: "STRIPE_SECRET_KEY is missing" 
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Initialize Stripe with the secret key from environment variables
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2023-10-16",
    });

    console.log(`Creating direct charge to Stripe account: ${stripeAccountId}`);
    
    // Calculate platform fee (10% of the amount)
    const applicationFeeAmount = Math.round(amount * 0.1);
    console.log(`Application fee (10%): ${applicationFeeAmount}`);
    
    // Add customer creation - this can help with checkout session creation issues
    let customerParams = {};
    // Let Stripe create an anonymous customer for this checkout
    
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
      },
      ...customerParams
    };
    
    console.log("Creating checkout session with config:", JSON.stringify(sessionConfig));
    
    try {
      // Create checkout session with Stripe-Account header for direct charge
      const session = await stripe.checkout.sessions.create(
        sessionConfig, 
        {
          stripeAccount: stripeAccountId
        }
      );

      console.log("Checkout session created successfully:", { 
        sessionId: session.id, 
        url: session.url?.substring(0, 30) + "..." 
      });

      // Return the session ID and URL to the client
      return new Response(JSON.stringify({ sessionId: session.id, url: session.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    } catch (stripeError: any) {
      console.error("Stripe API error:", { 
        message: stripeError.message,
        code: stripeError.code || stripeError.type,
        raw: stripeError
      });
      
      return new Response(
        JSON.stringify({ 
          error: "Stripe error", 
          message: stripeError.message,
          code: stripeError.code || stripeError.type,
          detail: stripeError.detail || stripeError.raw?.message || null
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        }
      );
    }
  } catch (error: any) {
    console.error("General error creating checkout session:", error);
    
    return new Response(JSON.stringify({ 
      error: error.message || "Unknown error occurred",
      timestamp: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
