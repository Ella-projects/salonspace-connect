
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0";

// Initialize Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;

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

interface ConnectAccountRequest {
  userId: string;
  email: string;
  name: string;
  redirectUrl: string;
}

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

    // Only a signed-in user can create or resume an account, and only their own
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) {
      return new Response(
        JSON.stringify({ success: false, error: "Please sign in to connect Stripe" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let requestData: ConnectAccountRequest;
    
    try {
      requestData = await req.json();
    } catch (e) {
      console.error("Failed to parse request JSON:", e);
      throw new Error("Invalid request format. Please provide JSON data.");
    }
    
    const { name, redirectUrl } = requestData;
    const userId = user.id;
    const email = user.email;

    if (!email || !redirectUrl) {
      throw new Error("Missing required fields: email or redirectUrl");
    }

    console.log("Creating Stripe Connect account for:", { userId, email, name });

    // Resume the user's existing account, if there is one. The ID is read from the
    // database, never taken from the browser.
    let account;
    const { data: saved, error: savedError } = await admin
      .from("salon_payment_details")
      .select("stripe_account_id")
      .eq("user_id", user.id)
      .maybeSingle();
    // Stop here rather than risk replacing an account we could not look up
    if (savedError) throw new Error(`Payment details lookup failed: ${savedError.message}`);
    if (saved?.stripe_account_id) {
      try {
        account = await stripe.accounts.retrieve(saved.stripe_account_id);
      } catch (retrieveError: any) {
        // Only replace an account this Stripe key cannot access
        if (!["account_invalid", "resource_missing"].includes(retrieveError.code)) {
          throw retrieveError;
        }
      }
    }

    // Otherwise create a Stripe Connect Express account
    if (!account) {
      try {
        account = await stripe.accounts.create({
          type: "express",
          email,
          capabilities: {
            transfers: { requested: true },
            card_payments: { requested: true },
          },
          business_type: "individual",
          business_profile: {
            name: name || "Salon Owner",
          },
          metadata: {
            user_id: userId
          }
        });
      } catch (stripeError: any) {
        console.error("Stripe account creation error:", stripeError);
        throw new Error(`Stripe account creation failed: ${stripeError.message}`);
      }
    }

    console.log("Using Stripe Connect account:", account.id);

    // Create an account link for onboarding
    let accountLink;
    try {
      accountLink = await stripe.accountLinks.create({
        account: account.id,
        refresh_url: redirectUrl,
        return_url: redirectUrl,
        type: "account_onboarding",
      });
    } catch (linkError: any) {
      console.error("Stripe account link creation error:", linkError);
      throw new Error(`Failed to create onboarding link: ${linkError.message}`);
    }

    console.log("Created account link with URL:", accountLink.url);

    // Only the server writes the account ID and status; the browser cannot
    const status = account.capabilities?.transfers === "active" ? "active" : "pending";
    const { error: saveError } = await admin.from("salon_payment_details").upsert(
      {
        user_id: user.id,
        stripe_account_id: account.id,
        stripe_account_status: status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (saveError) throw new Error(`Could not save the Stripe account: ${saveError.message}`);

    return new Response(
      JSON.stringify({
        success: true,
        status,
        accountId: account.id,
        accountLinkUrl: accountLink.url,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error creating Stripe Connect account:", error);
    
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
