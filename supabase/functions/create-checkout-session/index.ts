
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { priceFor } from "../_shared/pricing.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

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
    // The price and destination account are looked up below, never taken from the browser
    const { 
      salonId,
      description, 
      successUrl, 
      cancelUrl, 
      dateRange 
    } = await req.json();

    console.log("[Stripe Checkout] Request parameters:", { 
      salonId,
      description: description?.substring(0, 30) + (description?.length > 30 ? '...' : ''),
      successUrlProvided: !!successUrl,
      cancelUrlProvided: !!cancelUrl,
      hasDates: !!dateRange,
      dateRangeInfo: dateRange ? {
        from: dateRange.from,
        to: dateRange.to,
        dayCount: dateRange.dayCount
      } : 'No date range provided'
    });

    // Validate required parameters
    if (!salonId || !successUrl || !cancelUrl) {
      const missingParams = [];
      if (!salonId) missingParams.push('salonId');
      if (!successUrl) missingParams.push('successUrl');
      if (!cancelUrl) missingParams.push('cancelUrl');
      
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

    const reject = (message: string) =>
      new Response(JSON.stringify({ error: message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    // Service role: the payer is not allowed to be trusted with, or need access to,
    // the owner's payment details
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // The booking belongs to whoever is signed in, not to an ID sent by the browser
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) return reject("Please sign in to book");

    const { data: salon, error: salonError } = await supabase
      .from("salons")
      .select("owner_id, daily_rate, weekly_rate, hourly_rate, open_hour, close_hour, availability_date_from, availability_date_to")
      .eq("id", salonId)
      .maybeSingle();
    if (salonError) throw new Error(`Salon lookup failed: ${salonError.message}`);
    if (!salon?.daily_rate || salon.daily_rate <= 0) {
      return reject("Salon not found or has no price");
    }

    const { data: payment, error: paymentError } = await supabase
      .from("salon_payment_details")
      .select("stripe_account_id")
      .eq("user_id", salon.owner_id)
      .maybeSingle();
    if (paymentError) throw new Error(`Payment details lookup failed: ${paymentError.message}`);
    const stripeAccountId = payment?.stripe_account_id;
    if (!stripeAccountId) {
      return reject("This salon owner is not set up to receive payments yet");
    }

    const isDay = (value: unknown) =>
      typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
    if (!isDay(dateRange?.from) || !isDay(dateRange?.to)) {
      return reject("Booking dates are required");
    }
    const dayCount =
      (Date.parse(dateRange.to) - Date.parse(dateRange.from)) / 86_400_000 + 1;
    if (!Number.isInteger(dayCount) || dayCount < 1) {
      return reject("Invalid date range");
    }
    // Dates are yyyy-MM-dd, so they compare correctly as text
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
    if (dateRange.from < today) {
      return reject("Those dates are in the past. Please choose different dates.");
    }
    const { availability_date_from: opens, availability_date_to: closes } = salon;
    if ((opens && dateRange.from < opens) || (closes && dateRange.to > closes)) {
      return reject("Those dates are outside the salon's availability. Please choose different dates.");
    }

    // Hourly bookings: one day, from a start hour to an end hour (24 hour clock, UK time)
    const startHour = dateRange.startHour;
    const endHour = dateRange.endHour;
    const isHourly = startHour !== undefined || endHour !== undefined;
    if (isHourly) {
      if (!Number.isInteger(startHour) || !Number.isInteger(endHour) || startHour >= endHour) {
        return reject("Choose a start and end hour");
      }
      if (dayCount !== 1 || (dateRange.repeatWeeks ?? 1) !== 1) {
        return reject("Hourly bookings are for one day");
      }
      if (!salon.hourly_rate || startHour < salon.open_hour || endHour > salon.close_hour) {
        return reject("Those hours are outside the salon's opening hours");
      }
      if (dateRange.from === today) {
        const hourNow = Number(
          new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hourCycle: "h23" }).format(new Date())
        );
        if (startHour <= hourNow) return reject("That start time has already passed. Choose a later hour.");
      }
      const { data: free, error: freeError } = await supabase.rpc("hours_available", {
        p_salon_id: salonId,
        p_day: dateRange.from,
        p_start: startHour,
        p_end: endHour,
      });
      if (freeError) throw new Error(`Availability check failed: ${freeError.message}`);
      if (!free) return reject("Those hours are fully booked. Please choose different hours.");
    } else {
      // Don't take payment for dates that are already full
      const { data: available, error: availabilityError } = await supabase.rpc("dates_available", {
        p_salon_id: salonId,
        p_from: dateRange.from,
        p_to: dateRange.to,
      });
      if (availabilityError) {
        throw new Error(`Availability check failed: ${availabilityError.message}`);
      }
      if (!available) {
        return reject("Those dates are fully booked. Please choose different dates.");
      }
    }

    // Repeat bookings: the same weekday for several weeks, one day each, paid together
    const repeatWeeks = dateRange.repeatWeeks === undefined ? 1 : dateRange.repeatWeeks;
    if (!Number.isInteger(repeatWeeks) || repeatWeeks < 1 || repeatWeeks > 12) {
      return reject("Choose between 1 and 12 weeks");
    }
    if (repeatWeeks > 1) {
      if (dayCount !== 1) return reject("Repeat bookings are one day each week");
      const days = Array.from({ length: repeatWeeks }, (_, week) =>
        new Date(Date.parse(dateRange.from) + week * 7 * 86_400_000).toISOString().slice(0, 10)
      );
      if (closes && days[days.length - 1] > closes) {
        return reject("The last week is outside the salon's availability. Choose fewer weeks.");
      }
      for (const day of days.slice(1)) {
        const { data: free, error: freeError } = await supabase.rpc("dates_available", {
          p_salon_id: salonId,
          p_from: day,
          p_to: day,
        });
        if (freeError) throw new Error(`Availability check failed: ${freeError.message}`);
        if (!free) return reject(`${day} is fully booked. Choose different dates.`);
      }
    }

    // Each week is charged at the day rate; the fee is worked out per booking
    const unitAmount = isHourly
      ? salon.hourly_rate * (endHour - startHour)
      : repeatWeeks > 1 ? salon.daily_rate : priceFor(dayCount, salon.daily_rate, salon.weekly_rate);
    const feeEach = Math.round(unitAmount * 0.1);
    const amount = unitAmount * repeatWeeks;
    const currency = "GBP";

    // Initialize Stripe with the secret key
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });

    // Calculate application fee (10% of the amount)
    const applicationFeeAmount = feeEach * repeatWeeks;
    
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

    if (isHourly) {
      productName = `Salon Booking (${endHour - startHour} hour${endHour - startHour > 1 ? "s" : ""})`;
      productDescription = `Salon space rental on ${dateRange.from}, ${startHour}:00 to ${endHour}:00`;
    } else if (repeatWeeks > 1) {
      productName = `Salon Booking (${repeatWeeks} weekly bookings)`;
      productDescription = `Salon space rental every week from ${dateRange.from}, ${repeatWeeks} times`;
    } else if (dayCount > 1) {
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
              currency,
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
              currency,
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
        success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: cancelUrl,
        payment_intent_data: {
          application_fee_amount: applicationFeeAmount,
          transfer_data: {
            destination: stripeAccountId,
          },
        },
        // Read by the stripe-webhook function to create the booking
        metadata: {
          salon_id: salonId,
          hairdresser_id: user.id,
          date_from: dateRange.from,
          date_to: dateRange.to,
          salon_amount: unitAmount.toString(), // for each booking
          service_fee: feeEach.toString(), // for each booking
          repeat_weeks: repeatWeeks.toString(),
          ...(isHourly ? { start_hour: startHour.toString(), end_hour: endHour.toString() } : {})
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
