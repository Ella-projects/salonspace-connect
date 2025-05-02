
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";

// Get Stripe secret key from environment
const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
if (!stripeSecretKey) {
  console.error("STRIPE_SECRET_KEY is not set in environment variables");
}

// Initialize Stripe
const stripe = new Stripe(stripeSecretKey || "", {
  apiVersion: "2023-10-16",
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Check if Stripe is configured
    if (!stripeSecretKey) {
      throw new Error("Stripe is not configured. Please set up STRIPE_SECRET_KEY in edge function secrets.");
    }

    let requestData;
    try {
      requestData = await req.json();
    } catch (e) {
      console.error("Failed to parse request JSON:", e);
      throw new Error("Invalid request format. Please provide JSON data.");
    }

    const { accountId } = requestData;

    if (!accountId) {
      throw new Error("Account ID is required");
    }

    console.log("Checking Stripe Connect account:", accountId);

    // Retrieve the account from Stripe
    let account;
    try {
      account = await stripe.accounts.retrieve(accountId);
    } catch (stripeError: any) {
      console.error("Stripe account retrieval error:", stripeError);
      throw new Error(`Failed to retrieve Stripe account: ${stripeError.message}`);
    }

    // Determine account status
    let status = "pending";
    if (account.charges_enabled && account.payouts_enabled) {
      status = "active";
    } else if (account.details_submitted) {
      status = "submitted";
    }

    console.log("Account status:", status);

    return new Response(
      JSON.stringify({
        success: true,
        accountId: account.id,
        status,
        details_submitted: account.details_submitted,
        charges_enabled: account.charges_enabled,
        payouts_enabled: account.payouts_enabled,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error checking Stripe Connect account:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        errorDetails: error.toString() 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
