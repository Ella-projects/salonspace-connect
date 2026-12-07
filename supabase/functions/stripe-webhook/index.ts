import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

// Creates the booking once Stripe confirms payment. Called by Stripe, not the browser,
// so it is authenticated by the webhook signature rather than a Supabase JWT.
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
});

// Both confirmation emails are sent by the notifier, which also retries any that fail
async function sendConfirmationEmails(supabase: ReturnType<typeof createClient>) {
  const { error } = await supabase.functions.invoke("process-booking-notifications", { body: {} });
  if (error) console.error("[stripe-webhook] Email function failed:", error);
}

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

  // Cancelling needs the payment ID to refund it
  const savePaymentId = async () => {
    const { error } = await supabase
      .from("bookings")
      .update({ payment_intent_id: session.payment_intent as string })
      .eq("reference", reference);
    if (error) console.error("[stripe-webhook] Saving the payment ID failed:", error);
    return !error;
  };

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
    if (!(await savePaymentId())) return new Response("Update failed", { status: 500 });
    return new Response("Already booked", { status: 200 });
  }

  // A refunded payment must never become a booking, however late Stripe redelivers it
  const paymentIntentId = session.payment_intent as string;
  let refunded: boolean;
  try {
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId, {
      expand: ["latest_charge"],
    });
    refunded = (intent.latest_charge as Stripe.Charge | null)?.refunded ?? false;
  } catch (intentError) {
    console.error("[stripe-webhook] Payment lookup failed:", intentError);
    return new Response("Payment lookup failed", { status: 500 });
  }
  if (refunded) {
    return new Response("Already refunded", { status: 200 });
  }

  const repeatWeeks = Number(meta.repeat_weeks || 1);
  const { error } = meta.start_hour
    ? await supabase.rpc("create_hourly_booking", {
        p_salon_id: meta.salon_id,
        p_hairdresser_id: meta.hairdresser_id,
        p_day: meta.date_from,
        p_start_hour: Number(meta.start_hour),
        p_end_hour: Number(meta.end_hour),
        p_payment_amount: Number(meta.salon_amount),
        p_service_fee: Number(meta.service_fee),
        p_reference: reference,
        p_payment_intent: paymentIntentId,
      })
    : repeatWeeks > 1
    ? await supabase.rpc("create_repeat_bookings", {
        p_salon_id: meta.salon_id,
        p_hairdresser_id: meta.hairdresser_id,
        p_dates: Array.from({ length: repeatWeeks }, (_, week) =>
          new Date(Date.parse(meta.date_from) + week * 7 * 86_400_000).toISOString().slice(0, 10)
        ),
        p_payment_amount: Number(meta.salon_amount),
        p_service_fee: Number(meta.service_fee),
        p_reference: reference,
        p_payment_intent: paymentIntentId,
      })
    : await supabase.rpc("create_booking", {
        p_salon_id: meta.salon_id,
        p_hairdresser_id: meta.hairdresser_id,
        p_booking_date: meta.date_from,
        ...(meta.date_to !== meta.date_from ? { p_booking_date_to: meta.date_to } : {}),
        p_booking_time: null,
        p_payment_amount: Number(meta.salon_amount),
        p_reference: reference,
      });
  // Someone else took the last space while this person was paying: give the money back,
  // including the salon's share and the service fee
  if (error?.message === "SALON_FULL") {
    try {
      await stripe.refunds.create(
        { payment_intent: paymentIntentId, reverse_transfer: true, refund_application_fee: true },
        { idempotencyKey: `refund-${session.id}` }
      );
    } catch (refundError) {
      console.error("[stripe-webhook] Refund failed:", refundError);
      return new Response("Refund failed", { status: 500 });
    }
    console.log("[stripe-webhook] Dates full, payment refunded:", reference);
    return new Response("Dates full, refunded", { status: 200 });
  }
  if (error) {
    // A non-2xx response makes Stripe retry
    console.error("[stripe-webhook] Booking creation failed:", error);
    return new Response("Booking failed", { status: 500 });
  }

  // Repeat bookings save the payment ID as they are created
  const paymentIdSaved = repeatWeeks > 1 ? true : await savePaymentId();

  // The booking is saved. An email problem must not make Stripe retry or undo it.
  try {
    await sendConfirmationEmails(supabase);
  } catch (emailError) {
    console.error("[stripe-webhook] Confirmation emails failed:", emailError);
  }

  // A non-2xx response makes Stripe retry, which saves the ID without booking again
  if (!paymentIdSaved) return new Response("Update failed", { status: 500 });
  return new Response("Booked", { status: 200 });
});
