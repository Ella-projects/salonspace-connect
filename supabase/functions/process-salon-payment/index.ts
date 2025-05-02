
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0";

// Initialize Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") as string;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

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

    // Calculate platform fee (e.g., 10%)
    const platformFeePercentage = 0.1;
    const platformFeeAmount = Math.round(amount * platformFeePercentage);
    const salonOwnerAmount = amount - platformFeeAmount;

    console.log("Payment breakdown:", {
      totalAmount: amount,
      platformFee: platformFeeAmount,
      salonOwnerAmount,
    });
    
    // In a real application, we would use Stripe Connect to transfer funds
    // Find or create a Stripe Customer for the salon owner
    let stripeCustomerId = paymentDetails.stripe_customer_id;
    
    if (!stripeCustomerId) {
      // Get salon owner details from profiles
      const { data: ownerData } = await supabase
        .from("profiles")
        .select("email, full_name")
        .eq("id", salonData.owner_id)
        .single();
        
      if (!ownerData?.email) {
        throw new Error("Salon owner email not found");
      }
        
      // Create a Stripe Customer
      const customer = await stripe.customers.create({
        email: ownerData.email,
        name: ownerData.full_name || "Salon Owner",
        description: `Salon owner: ${salonData.owner_id}`,
      });
        
      stripeCustomerId = customer.id;
        
      // Save the customer ID
      await supabase
        .from("salon_payment_details")
        .update({ stripe_customer_id: stripeCustomerId })
        .eq("user_id", salonData.owner_id);
    }
    
    // Create a transfer to the connected account
    // In a production app, you would have an onboarded connected account
    // For demo purposes, we'll simulate a successful transfer
    let transferId = `tr_demo_${Date.now()}`;
    let transferStatus = "succeeded";
    
    try {
      // Check if this is a real connected account
      if (paymentDetails.stripe_account_id) {
        const transfer = await stripe.transfers.create({
          amount: salonOwnerAmount,
          currency: 'usd',
          destination: paymentDetails.stripe_account_id,
          description: `Payment for booking ${bookingReference}`,
          metadata: {
            booking_reference: bookingReference,
            salon_id: salonId
          }
        });
        
        transferId = transfer.id;
        transferStatus = transfer.status;
      } else {
        console.log("No connected Stripe account found, simulating transfer");
      }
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
