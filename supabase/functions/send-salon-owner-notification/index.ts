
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

interface NotificationRequest {
  conversationId: string;
  bookingReference: string;
  salonId: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("[send-salon-owner-notification] Function called");
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    const requestBody = await req.text();
    console.log("[send-salon-owner-notification] Request body received:", requestBody);
    
    const { conversationId, bookingReference, salonId }: NotificationRequest = JSON.parse(requestBody);

    if (!conversationId || !bookingReference || !salonId) {
      throw new Error("Missing required parameters");
    }

    console.log("[send-salon-owner-notification] Getting salon and booking details");
    
    // Get salon details
    const { data: salonData, error: salonError } = await supabase
      .from("salons")
      .select("*, owner:owner_id(full_name, email)")
      .eq("id", salonId)
      .single();
    
    if (salonError || !salonData) {
      console.error("[send-salon-owner-notification] Error fetching salon:", salonError);
      throw new Error("Failed to fetch salon details");
    }
    
    console.log("[send-salon-owner-notification] Salon data:", salonData);
    
    // Get booking details if it's an actual booking
    let bookingData = null;
    if (bookingReference.startsWith('Booking-')) {
      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .select("*, hairdresser:hairdresser_id(full_name)")
        .eq("reference", bookingReference)
        .single();
      
      if (!bookingError && booking) {
        bookingData = booking;
      }
    }
    
    const salonOwnerEmail = salonData.owner?.email;
    const salonOwnerName = salonData.owner?.full_name || "Salon Owner";
    const salonName = salonData.name;
    
    if (!salonOwnerEmail) {
      throw new Error("Salon owner email not found");
    }
    
    console.log("[send-salon-owner-notification] Sending email to:", salonOwnerEmail);
    
    // Prepare email content based on whether it's a booking or just an inquiry
    let subject, htmlContent;
    
    if (bookingData) {
      // It's a booking notification
      const bookingDate = new Date(bookingData.booking_date).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
      });
      const amount = (bookingData.payment_amount / 100).toFixed(2);
      const hairdresserName = bookingData.hairdresser?.full_name || "a hairdresser";
      
      subject = `New Booking Confirmed: ${salonName}`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">New Booking Confirmation</h2>
          <p>Hello ${salonOwnerName},</p>
          <p>Great news! ${hairdresserName} has booked your salon space and a conversation has been started.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Booking Details</h3>
            <p><strong>Salon:</strong> ${salonName}</p>
            <p><strong>Hairdresser:</strong> ${hairdresserName}</p>
            <p><strong>Amount:</strong> $${amount}</p>
            <p><strong>Date:</strong> ${bookingDate}</p>
            <p><strong>Reference ID:</strong> ${bookingReference}</p>
          </div>
          
          <p>A conversation has been started with the hairdresser. You can respond to them in the messaging section of your dashboard.</p>
          <p>Thank you for using our platform!</p>
          <p>Best regards,<br>The HairSalon Team</p>
        </div>
      `;
    } else {
      // It's just an inquiry
      subject = `New Inquiry: ${salonName}`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">New Inquiry Notification</h2>
          <p>Hello ${salonOwnerName},</p>
          <p>You have received a new inquiry about your salon ${salonName}.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p>A hairdresser has started a conversation with you regarding your salon.</p>
            <p><strong>Reference:</strong> ${bookingReference}</p>
          </div>
          
          <p>You can respond to this inquiry in the messaging section of your dashboard.</p>
          <p>Thank you for using our platform!</p>
          <p>Best regards,<br>The HairSalon Team</p>
        </div>
      `;
    }
    
    // Send the email
    const emailResponse = await resend.emails.send({
      from: "HairSalon <onboarding@resend.dev>",
      to: [salonOwnerEmail],
      subject: subject,
      html: htmlContent,
    });
    
    console.log("[send-salon-owner-notification] Email response:", emailResponse);
    
    return new Response(JSON.stringify({ 
      success: true,
      message: "Salon owner notification sent successfully" 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("[send-salon-owner-notification] Error in function:", error);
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
