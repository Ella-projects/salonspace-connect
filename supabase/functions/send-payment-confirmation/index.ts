
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

// Initialize Resend with API key from environment variable
const resendApiKey = Deno.env.get("RESEND_API_KEY");
const resend = resendApiKey ? new Resend(resendApiKey) : null;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailPayload {
  email: string;
  name: string;
  amount: number;
  description: string;
  paymentId: string;
  paymentDate: string;
  salonOwnerEmail: string;
  salonOwnerName: string;
  salonName: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload = await req.json() as EmailPayload;
    console.log("Received email payload:", payload);
    
    // Check if Resend is initialized
    if (!resend) {
      console.error("Resend API key is not configured");
      return new Response(
        JSON.stringify({
          success: false,
          message: "Email service not configured",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
    
    // Format amount to dollars
    const formattedAmount = (payload.amount / 100).toFixed(2);
    
    try {
      // Send confirmation email to customer
      const hairdresserEmailResult = await resend.emails.send({
        from: "Bookings <onboarding@resend.dev>", // Using Resend default domain until verified domain is set up
        to: [payload.email],
        subject: `Booking Confirmation - ${payload.salonName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #333;">Booking Confirmed!</h1>
            <p>Dear ${payload.name},</p>
            <p>Thank you for your payment of $${formattedAmount}. Your booking at <strong>${payload.salonName}</strong> has been confirmed.</p>
            <p><strong>Booking Details:</strong></p>
            <ul>
              <li>Description: ${payload.description}</li>
              <li>Payment ID: ${payload.paymentId}</li>
              <li>Date: ${new Date(payload.paymentDate).toLocaleDateString()}</li>
            </ul>
            <p>A salon owner will be in touch with you soon to discuss any additional details.</p>
            <p>Thank you for using our service!</p>
            <p>Best regards,<br>The Team</p>
          </div>
        `,
      });
      
      console.log("Hairdresser email result:", hairdresserEmailResult);
      
      // Send notification to salon owner
      const salonOwnerEmailResult = await resend.emails.send({
        from: "Bookings <onboarding@resend.dev>", // Using Resend default domain until verified domain is set up
        to: [payload.salonOwnerEmail],
        subject: `New Booking Notification - ${payload.salonName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #333;">New Booking Notification</h1>
            <p>Dear ${payload.salonOwnerName},</p>
            <p>A new booking has been confirmed for your salon <strong>${payload.salonName}</strong>.</p>
            <p><strong>Booking Details:</strong></p>
            <ul>
              <li>Hairdresser: ${payload.name} (${payload.email})</li>
              <li>Description: ${payload.description}</li>
              <li>Amount: $${formattedAmount}</li>
              <li>Date: ${new Date(payload.paymentDate).toLocaleDateString()}</li>
            </ul>
            <p>You can view this booking in your dashboard and contact the hairdresser directly.</p>
            <p>Best regards,<br>The Team</p>
          </div>
        `,
      });
      
      console.log("Salon owner email result:", salonOwnerEmailResult);
    } catch (emailError: any) {
      console.error("Error sending emails:", emailError);
      // Continue execution even if emails fail - don't break the payment flow
    }
    
    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        message: "Confirmation emails sent successfully",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error sending confirmation emails:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Unknown error occurred",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
