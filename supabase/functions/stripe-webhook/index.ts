import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

// Creates the booking once Stripe confirms payment. Called by Stripe, not the browser,
// so it is authenticated by the webhook signature rather than a Supabase JWT.
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
});

serve(async (req) => {
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await req.text(),
      req.headers.get("stripe-signature") ?? "",
      Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "",
      undefined,
      Stripe.createSubtleCryptoProvider()
    );
  } catch (error) {
    console.error("[stripe-webhook] Signature check failed:", error);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return new Response("Ignored", { status: 200 });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const meta = session.metadata ?? {};
  if (session.payment_status !== "paid" || !meta.salon_id || !meta.hairdresser_id) {
    return new Response("Ignored", { status: 200 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );
  // Must match the reference the success page looks for
  const reference = `BK-${session.id.slice(-16)}`;

  // Stripe retries and can deliver an event more than once
  const { data: existing, error: lookupError } = await supabase
    .from("bookings")
    .select("id")
    .eq("reference", reference)
    .limit(1);
  if (lookupError) {
    console.error("[stripe-webhook] Booking lookup failed:", lookupError);
    return new Response("Lookup failed", { status: 500 });
  }
  if (existing.length > 0) {
    return new Response("Already booked", { status: 200 });
  }

  const { error } = await supabase.rpc("create_booking", {
    p_salon_id: meta.salon_id,
    p_hairdresser_id: meta.hairdresser_id,
    p_booking_date: meta.date_from,
    ...(meta.date_to !== meta.date_from ? { p_booking_date_to: meta.date_to } : {}),
    p_booking_time: null,
    p_payment_amount: Number(meta.salon_amount),
    p_reference: reference,
  });
  if (error) {
    // A non-2xx response makes Stripe retry
    console.error("[stripe-webhook] Booking creation failed:", error);
    return new Response("Booking failed", { status: 500 });
  }

  return new Response("Booked", { status: 200 });
});
