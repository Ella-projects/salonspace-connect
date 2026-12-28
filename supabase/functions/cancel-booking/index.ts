import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "npm:resend@2.0.0";
import { type CancelledBy, hoursUntil, refundFor } from "./rules.ts";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const reply = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// Names are typed by users, so keep them from being read as HTML
const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

// With { confirm: false } this only says what the refund would be.
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return reply({ error: "Please sign in" }, 401);

    const { bookingId, confirm, expectedRefund } = await req.json();
    const { data: booking, error: lookupError } = await admin
      .from("bookings")
      .select("*, salon:salon_id(name, owner_id)")
      .eq("id", bookingId)
      .maybeSingle();
    if (lookupError) throw new Error(`Booking lookup failed: ${lookupError.message}`);

    const by: CancelledBy | null = booking?.hairdresser_id === user.id
      ? "hairdresser"
      : booking?.salon?.owner_id === user.id ? "salon" : null;
    // Same answer for a missing booking and someone else's
    if (!booking || !by) return reply({ error: "Booking not found" }, 404);
    if (booking.status === "cancelled") return reply({ error: "This booking is already cancelled" }, 409);
    if (booking.status !== "confirmed" || !booking.payment_intent_id) {
      return reply({ error: "This booking cannot be cancelled here" }, 409);
    }

    // A refund already made for this booking means an earlier attempt stopped halfway:
    // finish recording it rather than refunding again
    const { data: refunds } = await stripe.refunds.list({
      payment_intent: booking.payment_intent_id,
      limit: 100,
    });
    const earlier = refunds.find(
      (r) => r.metadata?.booking_id === booking.id && r.status !== "failed" && r.status !== "canceled"
    );

    let cancelledBy = by;
    let refundAmount: number;
    if (earlier) {
      cancelledBy = earlier.metadata!.cancelled_by as CancelledBy;
      refundAmount = earlier.amount;
    } else {
      const intent = await stripe.paymentIntents.retrieve(booking.payment_intent_id);
      // What this booking cost: the day rate plus its share of the service fee
      const amountPaid = booking.payment_amount +
        (booking.service_fee ?? intent.amount_received - booking.payment_amount);
      const due = refundFor(by, hoursUntil(booking.booking_date) + (booking.start_hour ?? 0), booking.payment_amount, amountPaid);
      if (due === null) return reply({ error: "This booking has already started" }, 409);
      refundAmount = due;
    }

    if (!confirm) return reply({ refundAmount, cancelledBy });

    if (!earlier) {
      // The notice period can run out while the confirmation is on screen
      if (expectedRefund !== refundAmount) {
        return reply({ error: "The refund amount has changed. Please check it and try again." }, 409);
      }
      if (refundAmount > 0) {
        await stripe.refunds.create(
          {
            payment_intent: booking.payment_intent_id,
            // A repeat booking shares one payment, so always say how much
            amount: refundAmount,
            reverse_transfer: true, // take the salon's share back
            refund_application_fee: by === "salon",
            metadata: { booking_id: booking.id, cancelled_by: by },
          },
          { idempotencyKey: `cancel-${booking.id}` }
        );
      }
    }

    const { data: updated, error: updateError } = await admin
      .from("bookings")
      .update({
        status: "cancelled",
        cancelled_by: cancelledBy,
        cancelled_at: new Date().toISOString(),
        refund_amount: refundAmount,
        ...(refundAmount > 0 ? { payment_status: "refunded" } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", booking.id)
      .eq("status", "confirmed")
      .select("id");
    if (updateError) throw new Error(`Could not mark the booking cancelled: ${updateError.message}`);

    // Only the request that changed the booking sends the emails
    if (updated.length > 0) {
      try {
        await sendEmails(admin, booking, cancelledBy, refundAmount);
      } catch (emailError) {
        console.error("[cancel-booking] Emails failed:", emailError);
      }
    }

    return reply({ refundAmount, cancelledBy });
  } catch (error) {
    console.error("[cancel-booking]", error);
    return reply({ error: "The booking could not be cancelled. Please try again." }, 500);
  }
});

// deno-lint-ignore no-explicit-any
async function sendEmails(admin: any, booking: any, cancelledBy: CancelledBy, refundAmount: number) {
  const { data: people, error } = await admin
    .from("profiles")
    .select("email, full_name")
    .in("id", [booking.hairdresser_id, booking.salon.owner_id]);
  if (error) throw new Error(error.message);

  const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
  const dates = booking.booking_date_to
    ? `${booking.booking_date} to ${booking.booking_date_to}`
    : booking.booking_date;

  for (const person of people) {
    const { error: sendError } = await resend.emails.send({
      from: "Beauty Connect <send@info.prisma-innovation.com>",
      to: [person.email],
      subject: `Booking cancelled: ${booking.salon.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <p>Hello ${escapeHtml(person.full_name || "there")},</p>
          <p>The ${cancelledBy === "salon" ? "salon" : "hairdresser"} cancelled this booking.</p>
          <p><strong>Salon:</strong> ${escapeHtml(booking.salon.name)}<br>
          <strong>Dates:</strong> ${escapeHtml(dates)}<br>
          <strong>Reference:</strong> ${escapeHtml(booking.reference)}<br>
          <strong>Refunded to the hairdresser:</strong> ${pounds(refundAmount)}</p>
        </div>
      `,
    });
    if (sendError) console.error("[cancel-booking] Email rejected:", sendError);
  }
}
