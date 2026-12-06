
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { Resend } from "npm:resend@2.0.0";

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

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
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
    console.log("[process-booking-notifications] Function triggered at:", new Date().toISOString());
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // First, get all booking IDs that already have notifications
    console.log("[process-booking-notifications] Fetching existing notification booking IDs");
    const { data: notifiedBookingIds, error: notificationError } = await supabase
      .from('email_notifications')
      .select('booking_id');
    
    if (notificationError) {
      console.error(`[process-booking-notifications] Failed to fetch notifications: ${notificationError.message}`);
      throw new Error(`Failed to fetch notifications: ${notificationError.message}`);
    }
    
    // Extract just the IDs into an array
    const notifiedIds = notifiedBookingIds?.map(record => record.booking_id) || [];
    console.log(`[process-booking-notifications] Found ${notifiedIds.length} already notified bookings`);
    
    // Now get all confirmed bookings
    const { data: allConfirmedBookings, error: bookingsError } = await supabase
      .from('bookings')
      .select(`
        id,
        salon_id,
        hairdresser_id,
        booking_date,
        booking_date_to,
        booking_time,
        payment_amount,
        reference,
        salon:salons (
          name,
          owner:profiles!salons_owner_id_fkey (
            email,
            full_name
          )
        )
      `)
      .eq('status', 'confirmed')
      .order('created_at', { ascending: true });

    if (bookingsError) {
      console.error(`[process-booking-notifications] Failed to fetch confirmed bookings: ${bookingsError.message}`);
      throw new Error(`Failed to fetch confirmed bookings: ${bookingsError.message}`);
    }

    // Filter out the bookings that already have notifications
    const pendingBookings = allConfirmedBookings?.filter(booking => !notifiedIds.includes(booking.id)) || [];
    console.log(`[process-booking-notifications] Found ${pendingBookings.length} pending notifications out of ${allConfirmedBookings?.length || 0} confirmed bookings`);
    
    if (pendingBookings.length === 0) {
      console.log("[process-booking-notifications] No pending notifications to process");
      return new Response(JSON.stringify({ 
        success: true,
        processed: 0,
        message: "No pending notifications to process" 
      }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      });
    }

    // Process each pending booking as a separate background task
    const processAllBookings = async () => {
      const results = [];
      for (const booking of pendingBookings) {
        try {
          const result = await processBooking(booking, supabase);
          results.push(result);
        } catch (error) {
          console.error(`[process-booking-notifications] Error processing booking ${booking.id}:`, error);
          results.push({
            booking_id: booking.id,
            status: "error",
            message: error.message
          });
        }
      }
      return results;
    };

    // Use EdgeRuntime.waitUntil to process these in the background if available
    const processPromise = processAllBookings();
    if (typeof EdgeRuntime !== 'undefined') {
      EdgeRuntime.waitUntil(processPromise);
    }

    // Immediately return response
    return new Response(JSON.stringify({ 
      success: true,
      processing: pendingBookings.length,
      message: `Processing ${pendingBookings.length} notifications in the background`
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("[process-booking-notifications] Error in function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

// Helper function to process a single booking notification
async function processBooking(booking: any, supabase: any) {
  const salonOwnerEmail = booking.salon?.owner?.email;
  const salonOwnerName = booking.salon?.owner?.full_name;
  const salonName = booking.salon?.name;

  if (!salonOwnerEmail) {
    console.error(`[process-booking-notifications] No salon owner email found for booking ${booking.id}`);
    return {
      booking_id: booking.id,
      status: "error",
      message: "No salon owner email found"
    };
  }

  console.log(`[process-booking-notifications] Processing booking ${booking.id} for salon ${salonName}`);
  
  // Send the email
  const formatDay = (day: string) =>
    new Date(day).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
  const formattedDate = booking.booking_date_to
    ? `${formatDay(booking.booking_date)} to ${formatDay(booking.booking_date_to)}`
    : formatDay(booking.booking_date);
  const amount = (booking.payment_amount / 100).toFixed(2);

  try {
    const emailResponse = await resend.emails.send({
      from: "HairSalon <send@info.prisma-innovation.com>",
      to: [salonOwnerEmail],
      subject: `New Booking Confirmed: ${salonName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">New Booking Confirmation</h2>
          <p>Hello ${escapeHtml(salonOwnerName || 'Salon Owner')},</p>
          <p>You have received a new booking for your salon.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Booking Details</h3>
            <p><strong>Salon:</strong> ${escapeHtml(salonName)}</p>
            <p><strong>Dates:</strong> ${formattedDate}</p>
            ${booking.booking_time ? `<p><strong>Time:</strong> ${booking.booking_time}</p>` : ''}
            <p><strong>Amount:</strong> £${amount}</p>
            <p><strong>Reference:</strong> ${booking.reference}</p>
          </div>
          
          <p>A conversation has been started with the hairdresser. You can respond to them in the messaging section of your dashboard.</p>
          <p>Thank you for using our platform!</p>
          <p>Best regards,<br>The HairSalon Team</p>
        </div>
      `,
    });

    // Don't record a rejected email as sent, so the next run tries again
    if (emailResponse.error) {
      throw new Error(emailResponse.error.message);
    }

    console.log(`[process-booking-notifications] Email sent for booking ${booking.id}, response:`, emailResponse);

    // Record the notification
    const { data: notificationData, error: notificationError } = await supabase
      .from('email_notifications')
      .insert({
        booking_id: booking.id,
        notification_type: 'booking_confirmation',
        recipient_email: salonOwnerEmail,
        recipient_name: salonOwnerName,
      })
      .select();

    if (notificationError) {
      console.error(`[process-booking-notifications] Failed to record notification: ${notificationError.message}`);
      return {
        booking_id: booking.id,
        status: "partial_success",
        message: "Email sent but notification record failed",
        email_id: emailResponse.id
      };
    }

    console.log(`[process-booking-notifications] Successfully processed booking ${booking.id}`);
    return {
      booking_id: booking.id,
      status: "success",
      notification_id: notificationData?.[0]?.id,
      email_id: emailResponse.id
    };
  } catch (error) {
    console.error(`[process-booking-notifications] Error sending email for booking ${booking.id}:`, error);
    return {
      booking_id: booking.id,
      status: "error",
      message: error.message
    };
  }
}

serve(handler);
