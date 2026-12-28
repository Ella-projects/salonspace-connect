
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Names are typed by users, so keep them from being read as HTML
const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface PaymentEmailRequest {
  email: string;
  name: string;
  amount: number;
  description: string;
  paymentId: string;
  paymentDate: string;
  bookingReference?: string;
  salonId?: string;
  salonName?: string;
}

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
    console.log("[send-payment-confirmation] Function called");
    
    const requestBody = await req.text();
    console.log("[send-payment-confirmation] Request body received:", requestBody);
    
    let payload: PaymentEmailRequest;
    
    try {
      payload = JSON.parse(requestBody);
    } catch (parseError) {
      console.error("[send-payment-confirmation] JSON parse error:", parseError);
      return new Response(
        JSON.stringify({ success: false, error: "Invalid JSON payload" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }
    
    const { 
      email, 
      name, 
      amount, 
      description, 
      paymentId, 
      paymentDate,
      bookingReference,
      salonName
    } = payload;

    console.log("[send-payment-confirmation] Parsed request:", { 
      email, 
      name, 
      amount, 
      description, 
      paymentId, 
      paymentDate,
      bookingReference,
      salonName
    });

    if (!email) {
      return new Response(
        JSON.stringify({ success: false, error: "Email is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const formattedAmount = (amount / 100).toFixed(2);
    const formattedDate = new Date(paymentDate).toLocaleDateString('en-US', {
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });

    // Don't wait for the email to be sent - use EdgeRuntime.waitUntil
    // to handle this task in the background
    const emailPromise = (async () => {
      try {
        console.log("[send-payment-confirmation] Preparing to send email to hairdresser:", email);
        
        const hairdresserEmailResponse = await resend.emails.send({
          from: "Beauty Connect <send@info.prisma-innovation.com>",
          to: [email],
          subject: "Booking confirmation - Beauty Connect",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #4CAF50;">Booking Successful!</h2>
              <p>Hello ${escapeHtml(name || 'valued customer')},</p>
              <p>Thank you for your booking. Your payment has been completed successfully.</p>
              
              <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3 style="margin-top: 0;">Booking Details</h3>
                <p><strong>Salon:</strong> ${escapeHtml(salonName || 'Salon')}</p>
                <p><strong>Amount:</strong> £${formattedAmount}</p>
                <p><strong>Description:</strong> ${escapeHtml(description)}</p>
                <p><strong>Transaction ID:</strong> ${escapeHtml(paymentId)}</p>
                <p><strong>Date:</strong> ${formattedDate}</p>
                ${bookingReference ? `<p><strong>Reference:</strong> ${escapeHtml(bookingReference)}</p>` : ''}
              </div>
              
              <p>A conversation with the salon owner has been started automatically. You can contact them directly through the messaging system in your dashboard.</p>
              <p>Thank you for using our service!</p>
              <p>Best regards,<br>The Beauty Connect team</p>
            </div>
          `,
        });
        
        console.log("[send-payment-confirmation] Hairdresser email response:", hairdresserEmailResponse);
        return { success: true, data: hairdresserEmailResponse };
      } catch (error) {
        console.error("[send-payment-confirmation] Error sending email:", error);
        return { success: false, error };
      }
    })();

    // Use EdgeRuntime.waitUntil to process the email in the background
    // This allows us to respond to the request immediately
    if (typeof EdgeRuntime !== 'undefined') {
      EdgeRuntime.waitUntil(emailPromise);
    } else {
      // Fallback for environments where EdgeRuntime is not available
      // Still try to wait for email but with a timeout
      const timeoutPromise = new Promise(resolve => setTimeout(resolve, 3000));
      await Promise.race([emailPromise, timeoutPromise]);
    }

    // Return success immediately without waiting for email completion
    return new Response(JSON.stringify({ 
      success: true,
      message: "Email confirmation initiated"
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("[send-payment-confirmation] Error in function:", error);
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
