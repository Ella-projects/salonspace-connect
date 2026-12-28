import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { Resend } from "npm:resend@2.0.0";

// Sends the booking confirmation to the salon owner and to the hairdresser. It runs when a
// booking is made and every few minutes after, so an email that failed is tried again.
const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

// Names are typed by users, so keep them from being read as HTML
const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SALON = "booking_confirmation";
const HAIRDRESSER = "hairdresser_confirmation";
// Stop retrying a hairdresser's confirmation after this long
const HAIRDRESSER_RETRY_MS = 3 * 24 * 3_600_000;

const formatDay = (day: string) =>
  new Date(day).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Server only: this sends email, so it requires the service role key
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceKey || req.headers.get("Authorization") !== `Bearer ${serviceKey}`) {
    return new Response(JSON.stringify({ success: false, error: "Forbidden" }), {
      status: 403,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: sent, error: sentError } = await supabase
      .from("email_notifications")
      .select("booking_id, notification_type");
    if (sentError) throw new Error(`Failed to fetch notifications: ${sentError.message}`);
    const done = (type: string) =>
      new Set(sent.filter((row) => row.notification_type === type).map((row) => row.booking_id));
    const salonDone = done(SALON);
    const hairdresserDone = done(HAIRDRESSER);

    const { data: confirmed, error: bookingsError } = await supabase
      .from("bookings")
      .select(`
        id,
        salon_id,
        hairdresser_id,
        booking_date,
        booking_date_to,
        booking_time,
        start_hour,
        end_hour,
        group_id,
        payment_amount,
        service_fee,
        payment_intent_id,
        reference,
        created_at,
        hairdresser:profiles!bookings_hairdresser_id_fkey (email, full_name),
        salon:salons (
          name,
          owner:profiles!salons_owner_id_fkey (email, full_name)
        )
      `)
      .eq("status", "confirmed")
      .order("created_at", { ascending: true });
    if (bookingsError) throw new Error(`Failed to fetch confirmed bookings: ${bookingsError.message}`);

    // A repeat booking is announced once, by its earliest booking
    const firstOfGroup = (booking: any) =>
      !booking.group_id ||
      !confirmed.some((other: any) => other.group_id === booking.group_id && other.booking_date < booking.booking_date);
    const recent = Date.now() - HAIRDRESSER_RETRY_MS;

    const jobs: Promise<unknown>[] = [];
    let pending = 0;
    for (const booking of confirmed as any[]) {
      if (!firstOfGroup(booking)) continue;
      if (!salonDone.has(booking.id)) {
        pending++;
        jobs.push(announce(supabase, SALON, booking));
      }
      if (!hairdresserDone.has(booking.id) && Date.parse(booking.created_at) > recent) {
        pending++;
        jobs.push(announce(supabase, HAIRDRESSER, booking));
      }
    }

    // Respond straight away and keep sending in the background where that is possible
    const all = Promise.allSettled(jobs);
    if (typeof EdgeRuntime !== "undefined") {
      EdgeRuntime.waitUntil(all);
    } else {
      await all;
    }

    return new Response(JSON.stringify({ success: true, processing: pending }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("[process-booking-notifications] Error in function:", error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

// Record the email, send it, and take the record back if the send fails
async function announce(supabase: any, type: string, booking: any) {
  const recipient = type === SALON ? booking.salon?.owner : booking.hairdresser;
  if (!recipient?.email) {
    console.error(`[process-booking-notifications] No ${type} email address for booking ${booking.id}`);
    return;
  }

  // Every week of a repeat booking is covered by the one email
  let weeks = [booking];
  if (booking.group_id) {
    const { data, error } = await supabase
      .from("bookings")
      .select("id, booking_date, payment_amount, service_fee")
      .eq("group_id", booking.group_id)
      .eq("status", "confirmed")
      .order("booking_date", { ascending: true });
    if (error) throw new Error(`Group lookup failed: ${error.message}`);
    if (data.length > 0) weeks = data;
  }

  const rows = weeks.map((week) => ({
    booking_id: week.id,
    notification_type: type,
    recipient_email: recipient.email,
    recipient_name: recipient.full_name,
  }));
  // The lead booking is the claim: if it is already recorded, another run has it
  const { error: claimError } = await supabase.from("email_notifications").insert(rows[0]);
  if (claimError) {
    if (claimError.code !== "23505") console.error("[process-booking-notifications] Claim failed:", claimError);
    return;
  }
  if (rows.length > 1) {
    await supabase.from("email_notifications").upsert(rows.slice(1), {
      onConflict: "booking_id,notification_type",
      ignoreDuplicates: true,
    });
  }

  try {
    const message = type === SALON ? salonEmail(booking, weeks) : hairdresserEmail(booking, weeks);
    const { error } = await resend.emails.send({
      from: "Beauty Connect <send@info.prisma-innovation.com>",
      to: [recipient.email],
      ...message,
    });
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error(`[process-booking-notifications] ${type} email failed for ${booking.id}:`, error);
    // Release the claim so the next run tries again
    await supabase
      .from("email_notifications")
      .delete()
      .in("booking_id", weeks.map((week) => week.id))
      .eq("notification_type", type);
  }
}

function datesOf(booking: any, weeks: any[]) {
  return weeks.length > 1
    ? weeks.map((week) => formatDay(week.booking_date)).join(", ")
    : booking.start_hour !== null && booking.start_hour !== undefined
      ? `${formatDay(booking.booking_date)}, ${booking.start_hour}:00 to ${booking.end_hour}:00`
      : booking.booking_date_to
        ? `${formatDay(booking.booking_date)} to ${formatDay(booking.booking_date_to)}`
        : formatDay(booking.booking_date);
}

function salonEmail(booking: any, weeks: any[]) {
  const total = weeks.reduce((sum, week) => sum + week.payment_amount, 0);
  const owner = booking.salon?.owner;
  return {
    subject: `New Booking Confirmed: ${booking.salon?.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4CAF50;">New Booking Confirmation</h2>
        <p>Hello ${escapeHtml(owner?.full_name || "Salon Owner")},</p>
        <p>You have received a new booking for your salon.</p>

        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Booking Details</h3>
          <p><strong>Salon:</strong> ${escapeHtml(booking.salon?.name)}</p>
          <p><strong>Dates:</strong> ${escapeHtml(datesOf(booking, weeks))}</p>
          ${booking.booking_time ? `<p><strong>Time:</strong> ${escapeHtml(booking.booking_time)}</p>` : ""}
          <p><strong>Amount:</strong> £${(total / 100).toFixed(2)}</p>
          <p><strong>Reference:</strong> ${escapeHtml(booking.reference)}</p>
        </div>

        <p>A conversation has been started with the hairdresser. You can respond to them in the messaging section of your dashboard.</p>
        <p>Best regards,<br>The Beauty Connect team</p>
      </div>
    `,
  };
}

function hairdresserEmail(booking: any, weeks: any[]) {
  // What they paid: the day rate plus the service fee. Older bookings did not store the fee.
  const paid = weeks.reduce(
    (sum, week) => sum + week.payment_amount + (week.service_fee ?? Math.round(week.payment_amount * 0.1)),
    0
  );
  const description = weeks.length > 1
    ? `${weeks.length} weekly bookings: ${datesOf(booking, weeks)}`
    : datesOf(booking, weeks);
  return {
    subject: "Booking confirmation - Beauty Connect",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4CAF50;">Booking Successful!</h2>
        <p>Hello ${escapeHtml(booking.hairdresser?.full_name || "valued customer")},</p>
        <p>Thank you for your booking. Your payment has been completed successfully.</p>

        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Booking Details</h3>
          <p><strong>Salon:</strong> ${escapeHtml(booking.salon?.name || "Salon")}</p>
          <p><strong>Amount:</strong> £${(paid / 100).toFixed(2)}</p>
          <p><strong>Dates:</strong> ${escapeHtml(description)}</p>
          ${booking.payment_intent_id ? `<p><strong>Transaction ID:</strong> ${escapeHtml(booking.payment_intent_id)}</p>` : ""}
          <p><strong>Booked on:</strong> ${formatDay(booking.created_at)}</p>
          <p><strong>Reference:</strong> ${escapeHtml(booking.reference)}</p>
        </div>

        <p>A conversation with the salon owner has been started automatically. You can contact them directly through the messaging system in your dashboard.</p>
        <p>Best regards,<br>The Beauty Connect team</p>
      </div>
    `,
  };
}

serve(handler);
