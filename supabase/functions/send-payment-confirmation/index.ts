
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
  salonOwnerEmail?: string; // New field for salon owner email
  salonOwnerName?: string; // New field for salon owner name
  salonName?: string; // New field for salon name
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      email, 
      name, 
      amount, 
      description, 
      paymentId, 
      paymentDate,
      salonOwnerEmail,
      salonOwnerName,
      salonName
    }: PaymentEmailRequest = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    const formattedAmount = (amount / 100).toFixed(2);
    const formattedDate = new Date(paymentDate).toLocaleDateString('en-US', {
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });

    // Send email to hairdresser
    const hairdresserEmailResponse = await resend.emails.send({
      from: "HairSalon <onboarding@resend.dev>",
      to: [email],
      subject: "Payment Confirmation - HairSalon",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">Payment Successful!</h2>
          <p>Hello ${name || 'valued customer'},</p>
          <p>Thank you for your payment. Your transaction has been completed successfully.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Payment Details</h3>
            <p><strong>Amount:</strong> $${formattedAmount}</p>
            <p><strong>Description:</strong> ${description}</p>
            <p><strong>Transaction ID:</strong> ${paymentId}</p>
            <p><strong>Date:</strong> ${formattedDate}</p>
          </div>
          
          <p>If you have any questions about your booking or payment, please contact our support team.</p>
          <p>Thank you for choosing our service!</p>
          <p>Best regards,<br>The HairSalon Team</p>
        </div>
      `,
    });
    
    console.log("Payment confirmation email sent to hairdresser:", hairdresserEmailResponse);
    
    // Send email to salon owner if provided - improved check for email existence
    let salonOwnerEmailResponse = null;
    if (salonOwnerEmail && salonOwnerEmail.includes('@')) {
      console.log("Attempting to send email to salon owner:", salonOwnerEmail);
      salonOwnerEmailResponse = await resend.emails.send({
        from: "HairSalon <onboarding@resend.dev>",
        to: [salonOwnerEmail],
        subject: `New Booking: ${salonName || 'Your Salon'} - HairSalon`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #4CAF50;">New Booking Notification</h2>
            <p>Hello ${salonOwnerName || 'Salon Owner'},</p>
            <p>Great news! A hairdresser has just booked your salon space.</p>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Booking Details</h3>
              <p><strong>Salon:</strong> ${salonName || 'Your Salon'}</p>
              <p><strong>Hairdresser:</strong> ${name}</p>
              <p><strong>Amount:</strong> $${formattedAmount}</p>
              <p><strong>Date:</strong> ${formattedDate}</p>
              <p><strong>Reference ID:</strong> ${paymentId}</p>
            </div>
            
            <p>You can view this booking in your dashboard and communicate with the hairdresser there.</p>
            <p>Thank you for using our platform!</p>
            <p>Best regards,<br>The HairSalon Team</p>
          </div>
        `,
      });
      
      console.log("Booking notification email sent to salon owner:", salonOwnerEmailResponse);
    } else {
      console.warn("No valid salon owner email provided, skipping notification email:", salonOwnerEmail);
    }

    return new Response(JSON.stringify({ 
      hairdresserEmail: hairdresserEmailResponse, 
      salonOwnerEmail: salonOwnerEmailResponse 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-payment-confirmation function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
