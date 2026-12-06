
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0";

// Initialize Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize Stripe
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PaymentRequest {
  salonId: string;
  amount: number;
  bookingReference: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Server-only: this moves money, so a valid JWT (including the public anon key
  // or any signed-in user's token) is not enough. Require the service role key.
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey || req.headers.get("Authorization") !== `Bearer ${serviceRoleKey}`) {
    return new Response(
      JSON.stringify({ success: false, error: "Not authorized" }),
      {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  try {
    const { salonId, amount, bookingReference }: PaymentRequest = await req.json();

    console.log("Processing payment to salon owner:", { salonId, amount, bookingReference });

    // Get salon owner details
    const { data: salonData, error: salonError } = await supabase
      .from("salons")
      .select("owner_id")
      .eq("id", salonId)
      .single();

    if (salonError || !salonData) {
      throw new Error(`Salon not found: ${salonError?.message}`);
    }

    // Get the salon owner's Stripe account ID
    const { data: paymentDetails, error: paymentError } = await supabase
      .from("salon_payment_details")
      .select("stripe_account_id, stripe_account_status")
      .eq("user_id", salonData.owner_id)
      .single();

    if (paymentError) {
      console.log("Error fetching payment details:", paymentError);
      return new Response(
        JSON.stringify({ success: false, message: "Error fetching salon owner payment details" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!paymentDetails?.stripe_account_id) {
      console.log("Salon owner has not connected a Stripe account yet");
      return new Response(
        JSON.stringify({ success: false, message: "Salon owner has not connected a Stripe account" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // If account status is not active, payments can't be processed
    if (paymentDetails.stripe_account_status !== 'active') {
      console.log("Salon owner's Stripe account is not fully activated yet");
      return new Response(
        JSON.stringify({ success: false, message: "Salon owner's Stripe account is not fully activated yet" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Calculate platform fee (e.g., 10%)
    const platformFeePercentage = 0.1;
    const platformFeeAmount = Math.round(amount * platformFeePercentage);
    const salonOwnerAmount = amount - platformFeeAmount;

    console.log("Payment breakdown:", {
      totalAmount: amount,
      platformFee: platformFeeAmount,
      salonOwnerAmount,
    });
    
    // Create a transfer to the connected account
    let transferId = `tr_demo_${Date.now()}`;
    let transferStatus = "succeeded";
    
    try {
      // Create a transfer to the connected Stripe account
      const transfer = await stripe.transfers.create({
        amount: salonOwnerAmount,
        currency: 'GBP',
        destination: paymentDetails.stripe_account_id,
        description: `Payment for booking ${bookingReference}`,
        metadata: {
          booking_reference: bookingReference,
          salon_id: salonId
        }
      });
      
      transferId = transfer.id;
      transferStatus = transfer.status;
    } catch (transferError) {
      console.error("Transfer error:", transferError);
      transferStatus = "failed";
    }

    // Update the booking with payment transfer status
    const { error: bookingUpdateError } = await supabase
      .from("bookings")
      .update({
        salon_owner_paid: transferStatus === "succeeded",
        salon_owner_payment_date: transferStatus === "succeeded" ? new Date().toISOString() : null,
        payment_transfer_id: transferId,
        payment_transfer_status: transferStatus
      })
      .eq("reference", bookingReference);

    if (bookingUpdateError) {
      console.error("Error updating booking payment status:", bookingUpdateError);
    }

    return new Response(
      JSON.stringify({
        success: transferStatus === "succeeded",
        message: `Payment ${transferStatus} to salon owner`,
        amount: salonOwnerAmount,
        transfer_id: transferId,
        transfer_status: transferStatus
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error processing salon owner payment:", error);
    
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
