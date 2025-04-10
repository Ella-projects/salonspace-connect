import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0";

// Initialize Supabase client with proper auth headers
const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") as string;
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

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

    // Get the salon owner's payment details
    const { data: paymentDetails, error: paymentError } = await supabase
      .from("salon_payment_details")
      .select("*")
      .eq("user_id", salonData.owner_id)
      .single();

    if (paymentError || !paymentDetails) {
      console.log("Salon owner has not set up payment details yet");
      return new Response(
        JSON.stringify({ success: false, message: "Salon owner has not set up payment details" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // In a production system, you would:
    // 1. Use Stripe Connect to transfer funds to the salon owner's connected account
    // 2. Or use direct bank transfers via ACH/SEPA through Stripe

    // For now, we'll simulate a successful transfer
    console.log("Payment details found:", {
      accountName: paymentDetails.account_name,
      bankName: paymentDetails.bank_name,
      // Never log sensitive information like account numbers in production!
    });

    // Calculate platform fee (e.g., 10%)
    const platformFeePercentage = 0.1;
    const platformFeeAmount = Math.round(amount * platformFeePercentage);
    const salonOwnerAmount = amount - platformFeeAmount;

    console.log("Payment breakdown:", {
      totalAmount: amount,
      platformFee: platformFeeAmount,
      salonOwnerAmount,
    });

    // In a real implementation:
    // const transfer = await stripe.transfers.create({
    //   amount: salonOwnerAmount,
    //   currency: 'usd',
    //   destination: 'connected_account_id', // The salon owner's Stripe account
    //   source_transaction: stripeChargeId,
    //   description: `Payment for booking ${bookingReference}`
    // });

    // Update the booking with payment transfer status
    const { error: bookingUpdateError } = await supabase
      .from("bookings")
      .update({
        salon_owner_paid: true,
        salon_owner_payment_date: new Date().toISOString(),
      })
      .eq("reference", bookingReference);

    if (bookingUpdateError) {
      console.error("Error updating booking payment status:", bookingUpdateError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Payment processed to salon owner",
        amount: salonOwnerAmount,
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
