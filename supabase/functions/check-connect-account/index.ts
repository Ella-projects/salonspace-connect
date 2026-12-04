import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0";

// Initialize Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;

// Initialize Stripe
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
});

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
    const refuse = (message: string, status: number) =>
      new Response(JSON.stringify({ success: false, error: message }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return refuse("Please sign in", 401);

    const { accountId, code, redirectUri } = await req.json();

    // If we have a code, this is an OAuth redirect flow
    if (code) {
      console.log("Processing OAuth redirect with code");
      
      // Exchange the authorization code for an account ID
      const response = await stripe.oauth.token({
        grant_type: 'authorization_code',
        code,
      });
      
      if (!response || !response.stripe_user_id) {
        throw new Error("Failed to get Stripe account ID from OAuth code");
      }
      
      const stripeAccountId = response.stripe_user_id;
      console.log(`OAuth successful, retrieved account ID: ${stripeAccountId}`);
      
      // Get account details to check status
      const account = await stripe.accounts.retrieve(stripeAccountId);
      
      return new Response(
        JSON.stringify({
          success: true,
          accountId: stripeAccountId,
          status: account.capabilities?.transfers === 'active' ? 'active' : 'pending',
          message: "Successfully connected Stripe account"
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }
    
    // If we have an accountId, this is a status check
    if (accountId) {
      // People can only look up the account saved against their own profile
      const { data: saved, error: savedError } = await admin
        .from("salon_payment_details")
        .select("stripe_account_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (savedError) throw new Error(`Payment details lookup failed: ${savedError.message}`);
      if (saved?.stripe_account_id !== accountId) {
        return refuse("That is not your Stripe account", 403);
      }

      console.log(`Checking status for Stripe account: ${accountId}`);
      
      // Retrieve the account to check its status
      const account = await stripe.accounts.retrieve(accountId);
      
      // Determine account status
      let status = 'pending';
      // A submitted form is not enough: payments need the transfers capability
      if (account.capabilities?.transfers === 'active') {
        status = 'active';
      } else if (account.requirements?.disabled_reason) {
        status = 'disabled';
      }
      
      console.log(`Account status: ${status}`);
      
      return new Response(
        JSON.stringify({
          success: true,
          accountId: accountId,
          status: status,
          detailsSubmitted: account.details_submitted,
          chargesEnabled: account.charges_enabled,
          payoutsEnabled: account.payouts_enabled,
          requirements: account.requirements
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }
    
    return new Response(
      JSON.stringify({
        success: false,
        error: "Missing required parameters",
        message: "Either accountId or code is required"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  } catch (error: any) {
    console.error("Error checking Stripe account:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Unknown error occurred",
        details: error.type || error.code || null
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
