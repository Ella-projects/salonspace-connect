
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
    console.log("[Stripe Checkout] Processing checkout request");
    const { 
      amount, 
      currency, 
      description, 
      successUrl, 
      cancelUrl, 
      stripeAccountId, 
      dateRange 
    } = await req.json();

    console.log("[Stripe Checkout] Request parameters:", { 
      amount, 
      currency, 
      description: description?.substring(0, 30) + (description?.length > 30 ? '...' : ''),
      successUrlProvided: !!successUrl,
      cancelUrlProvided: !!cancelUrl,
      stripeAccountId: stripeAccountId?.substring(0, 8) + '...', // Only log partial ID for security
      hasDates: !!dateRange,
      dateRangeInfo: dateRange ? {
        from: dateRange.from,
        to: dateRange.to,
        dayCount: dateRange.dayCount
      } : 'No date range provided'
    });

    // Validate required parameters
    if (!amount || !successUrl || !cancelUrl || !stripeAccountId) {
      const missingParams = [];
      if (!amount) missingParams.push('amount');
      if (!successUrl) missingParams.push('successUrl');
      if (!cancelUrl) missingParams.push('cancelUrl');
      if (!stripeAccountId) missingParams.push('stripeAccountId');
      
      console.error(`[Stripe Checkout] Missing required parameters: ${missingParams.join(', ')}`);
      return new Response(
        JSON.stringify({ 
          error: "Missing required parameters",
          missingParams
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Initialize Stripe with the secret key
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });

    // Calculate application fee (10% of the amount)
    const applicationFeeAmount = Math.round(amount * 0.1);
    
    // IMPORTANT: The salon owner receives the full 'amount' 
    // The hairdresser pays the original amount plus the application fee
    const totalAmount = amount + applicationFeeAmount;
    
    console.log(`[Stripe Checkout] Creating direct charge with breakdown:`, {
      originalAmount: amount,
      applicationFee: applicationFeeAmount,
      totalChargeToHairdresser: totalAmount,
      salonOwnerReceives: amount
    });

    // Create product name with date range information if available
    let productName = "Salon Booking";
    let productDescription = "Salon space rental";

    if (dateRange && dateRange.from && dateRange.to) {
      const dayCount = dateRange.dayCount || 1;
      productName = `Salon Booking (${dayCount} day${dayCount > 1 ? 's' : ''})`;
      productDescription = `Salon space rental from ${dateRange.from} to ${dateRange.to}`;
      console.log(`[Stripe Checkout] Date range booking details:`, { productName, productDescription });
    }

    // Create checkout session with direct charge configuration
    const session = await stripe.checkout.sessions.create(
      {
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: currency || "GBP",
              product_data: {
                name: description || productName,
                description: productDescription
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
          {
            price_data: {
              currency: currency || "GBP",
              product_data: {
                name: "Service Fee",
                description: "Platform service fee (10%)"
              },
              unit_amount: applicationFeeAmount,
            },
            quantity: 1,
          }
        ],
        mode: "payment",
        success_url: successUrl,
        cancel_url: cancelUrl,
        payment_intent_data: {
          application_fee_amount: applicationFeeAmount,
          transfer_data: {
            destination: stripeAccountId,
          },
        },
        metadata: dateRange ? {
          booking_type: dateRange.from && dateRange.to ? 'range' : 'single',
          date_from: dateRange.from || '',
          date_to: dateRange.to || '',
          day_count: dateRange.dayCount?.toString() || '1'
        } : {
          booking_type: 'single'
        }
      }
    );

    console.log("[Stripe Checkout] ✅ Checkout session created successfully:", { 
      sessionId: session.id.substring(0, 10) + '...', 
      url: session.url?.substring(0, 30) + '...' 
    });

    return new Response(JSON.stringify({ sessionId: session.id, url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("[Stripe Checkout] Error creating checkout session:", error);
    
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "Unknown error occurred",
      errorType: error instanceof Error ? error.constructor.name : "Unknown"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
