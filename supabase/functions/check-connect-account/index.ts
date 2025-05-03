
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

    // Parse the request body
    const requestData = await req.json();
    
    // Case 1: Exchange code for account ID (OAuth redirect handling)
    if (requestData.code && requestData.redirectUri) {
      try {
        console.log("Exchanging code for account ID:", requestData.code);
        
        // Exchange the authorization code for an account ID
        const response = await stripe.oauth.token({
          grant_type: 'authorization_code',
          code: requestData.code,
        });
        
        // Get the connected account ID
        const connectedAccountId = response.stripe_user_id;
        
        // Check the account status
        const account = await stripe.accounts.retrieve(connectedAccountId);
        
        console.log("Retrieved account:", {
          id: account.id,
          charges_enabled: account.charges_enabled,
          payouts_enabled: account.payouts_enabled,
          details_submitted: account.details_submitted
        });
        
        return new Response(
          JSON.stringify({
            accountId: connectedAccountId,
            status: account.details_submitted ? (account.charges_enabled ? 'active' : 'pending') : 'incomplete',
            detailsSubmitted: account.details_submitted,
            chargesEnabled: account.charges_enabled
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 200,
          }
        );
      } catch (error) {
        console.error("Error exchanging code:", error);
        throw new Error("Failed to exchange OAuth code");
      }
    }
    
    // Case 2: Check account status (when accountId is provided)
    if (requestData.accountId) {
      try {
        console.log("Retrieving account status for:", requestData.accountId);
        
        // Retrieve the account to check its status
        const account = await stripe.accounts.retrieve(requestData.accountId);
        
        return new Response(
          JSON.stringify({
            accountId: account.id,
            status: account.details_submitted ? (account.charges_enabled ? 'active' : 'pending') : 'incomplete',
            detailsSubmitted: account.details_submitted,
            payoutsEnabled: account.payouts_enabled,
            chargesEnabled: account.charges_enabled
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 200,
          }
        );
      } catch (error) {
        console.error("Error retrieving account:", error);
        throw new Error(`Failed to retrieve Stripe account: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    
    // If neither code nor accountId was provided
    throw new Error("Missing required parameters: code+redirectUri or accountId");
    
  } catch (error: any) {
    console.error("Function error:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "An unknown error occurred",
        errorTimestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
};

serve(handler);
