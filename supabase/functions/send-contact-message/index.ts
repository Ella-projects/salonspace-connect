import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

// Public: anyone can send a message. It only ever emails the support address below.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const reply = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { name, email, message, website } = await req.json();

    // A hidden field that only bots fill in: pretend it worked
    if (website) return reply({ success: true });

    if (
      typeof name !== "string" || name.trim().length < 1 || name.length > 100 ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200 ||
      typeof message !== "string" || message.trim().length < 10 || message.length > 3000
    ) {
      return reply({ error: "Please fill in your name, a valid email and a message of at least 10 characters" }, 400);
    }

    const support = Deno.env.get("SUPPORT_EMAIL");
    if (!support) {
      console.error("[send-contact-message] SUPPORT_EMAIL is not set");
      return reply({ error: "Messages cannot be sent right now" }, 500);
    }

    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    const { error } = await resend.emails.send({
      from: "Beauty Connect <send@info.prisma-innovation.com>",
      to: [support],
      reply_to: email,
      subject: `Message from ${name.replace(/[\r\n]+/g, " ").slice(0, 100)}`,
      html: `
        <p><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)}) wrote:</p>
        <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
      `,
    });
    if (error) throw new Error(error.message);

    return reply({ success: true });
  } catch (error) {
    console.error("[send-contact-message]", error);
    return reply({ error: "Your message could not be sent. Please try again." }, 500);
  }
});
