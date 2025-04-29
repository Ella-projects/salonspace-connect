
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = "https://ykulmcfttssbtsoakvoo.supabase.co";
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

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

    // Get the verified email for testing (using the current authenticated user's email)
    // This is needed because Resend only allows sending to your own email in test mode
    const verifiedTestEmail = "demmanuella45@gmail.com";
    const isTestMode = true; // Set to true during development/testing, false in production

    // Process each pending booking
    const results = [];
    for (const booking of pendingBookings) {
      const salonOwnerEmail = booking.salon?.owner?.email;
      const salonOwnerName = booking.salon?.owner?.full_name;
      const salonName = booking.salon?.name;

      if (!salonOwnerEmail) {
        console.error(`[process-booking-notifications] No salon owner email found for booking ${booking.id}`);
        results.push({
          booking_id: booking.id,
          status: "error",
          message: "No salon owner email found"
        });
        continue;
      }

      try {
        console.log(`[process-booking-notifications] Processing booking ${booking.id} for salon ${salonName}`);
        
        // Send the email
        const formattedDate = new Date(booking.booking_date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        const amount = (booking.payment_amount / 100).toFixed(2);

        // In test mode, always send to the verified email but include the intended recipient in the subject
        // This allows testing without needing a verified domain
        const recipientEmail = isTestMode ? verifiedTestEmail : salonOwnerEmail;
        const emailSubject = isTestMode 
          ? `[TEST - Originally for: ${salonOwnerEmail}] New Booking Confirmed: ${salonName}`
          : `New Booking Confirmed: ${salonName}`;

        const emailResponse = await resend.emails.send({
          from: "HairSalon <onboarding@resend.dev>",
          to: [recipientEmail],
          subject: emailSubject,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #4CAF50;">New Booking Confirmation</h2>
              ${isTestMode ? `<p><strong>THIS IS A TEST EMAIL</strong></p><p><strong>Intended recipient:</strong> ${salonOwnerEmail}</p>` : ''}
              <p>Hello ${salonOwnerName || 'Salon Owner'},</p>
              <p>You have received a new booking for your salon.</p>
              
              <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3 style="margin-top: 0;">Booking Details</h3>
                <p><strong>Salon:</strong> ${salonName}</p>
                <p><strong>Date:</strong> ${formattedDate}</p>
                ${booking.booking_time ? `<p><strong>Time:</strong> ${booking.booking_time}</p>` : ''}
                <p><strong>Amount:</strong> $${amount}</p>
                <p><strong>Reference:</strong> ${booking.reference}</p>
              </div>
              
              <p>A conversation has been started with the hairdresser. You can respond to them in the messaging section of your dashboard.</p>
              <p>Thank you for using our platform!</p>
              <p>Best regards,<br>The HairSalon Team</p>
            </div>
          `,
        });

        console.log(`[process-booking-notifications] Email sent for booking ${booking.id}, response:`, emailResponse);

        // Record the notification even if we sent to a different email in test mode
        const { data: notificationData, error: notificationError } = await supabase
          .from('email_notifications')
          .insert({
            booking_id: booking.id,
            notification_type: 'booking_confirmation',
            recipient_email: salonOwnerEmail, // Record the intended recipient
            recipient_name: salonOwnerName,
          })
          .select();

        if (notificationError) {
          console.error(`[process-booking-notifications] Failed to record notification: ${notificationError.message}`);
          results.push({
            booking_id: booking.id,
            status: "partial_success",
            message: "Email sent but notification record failed",
            email_id: emailResponse.id
          });
        } else {
          console.log(`[process-booking-notifications] Successfully processed booking ${booking.id}`);
          results.push({
            booking_id: booking.id,
            status: "success",
            notification_id: notificationData?.[0]?.id,
            email_id: emailResponse.id,
            sent_to: recipientEmail,
            actual_recipient: salonOwnerEmail,
            test_mode: isTestMode
          });
        }
      } catch (error: any) {
        console.error(`[process-booking-notifications] Error processing booking ${booking.id}:`, error);
        results.push({
          booking_id: booking.id,
          status: "error",
          message: error.message
        });
      }
    }

    return new Response(JSON.stringify({ 
      success: true,
      processed: results.filter(r => r.status === "success").length,
      results: results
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

serve(handler);
