
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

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

  try {
    console.log("[send-payment-confirmation] Function called");
    
    const requestBody = await req.text();
    console.log("[send-payment-confirmation] Request body received:", requestBody);
    
    const { 
      email, 
      name, 
      amount, 
      description, 
      paymentId, 
      paymentDate,
      bookingReference,
      salonName
    }: PaymentEmailRequest = JSON.parse(requestBody);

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
      throw new Error("Email is required");
    }

    const formattedAmount = (amount / 100).toFixed(2);
    const formattedDate = new Date(paymentDate).toLocaleDateString('en-US', {
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });

    // Get the verified email for testing
    const verifiedTestEmail = "demmanuella45@gmail.com";
    const isTestMode = true; // Set to true during development/testing, false in production

    // In test mode, always send to the verified email but include the intended recipient in the subject
    const recipientEmail = isTestMode ? verifiedTestEmail : email;
    const emailSubject = isTestMode 
      ? `[TEST - Originally for: ${email}] Booking Confirmation - HairSalon`
      : `Booking Confirmation - HairSalon`;

    console.log(`[send-payment-confirmation] Preparing to send email to recipient: ${recipientEmail} (intended for: ${email})`);
    
    // Send email
    const hairdresserEmailResponse = await resend.emails.send({
      from: "HairSalon <onboarding@resend.dev>",
      to: [recipientEmail],
      subject: emailSubject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">Booking Successful!</h2>
          ${isTestMode ? `<p><strong>THIS IS A TEST EMAIL</strong></p><p><strong>Intended recipient:</strong> ${email}</p>` : ''}
          <p>Hello ${name || 'valued customer'},</p>
          <p>Thank you for your booking. Your payment has been completed successfully.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Booking Details</h3>
            <p><strong>Salon:</strong> ${salonName || 'Salon'}</p>
            <p><strong>Amount:</strong> $${formattedAmount}</p>
            <p><strong>Description:</strong> ${description}</p>
            <p><strong>Transaction ID:</strong> ${paymentId}</p>
            <p><strong>Date:</strong> ${formattedDate}</p>
            ${bookingReference ? `<p><strong>Reference:</strong> ${bookingReference}</p>` : ''}
          </div>
          
          <p>A conversation with the salon owner has been started automatically. You can contact them directly through the messaging system in your dashboard.</p>
          <p>Thank you for using our service!</p>
          <p>Best regards,<br>The HairSalon Team</p>
        </div>
      `,
    });
    
    console.log("[send-payment-confirmation] Email response:", hairdresserEmailResponse);

    return new Response(JSON.stringify({ 
      success: true,
      emailResponse: hairdresserEmailResponse,
      testModeActive: isTestMode,
      intendedRecipient: email,
      actualRecipient: recipientEmail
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
