import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "npm:resend@2.0.0";

// Emails hairdressers who asked for alerts in a salon's city. Called by the salon owner's
// browser right after they list, and it only ever announces a new salon once.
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
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return reply({ error: "Please sign in" }, 401);

    const { salonId } = await req.json();

    // Claim the salon first: only its owner, only once, and only while it is new
    const since = new Date(Date.now() - 24 * 3_600_000).toISOString();
    const { data: claimed, error: claimError } = await admin
      .from("salons")
      .update({ alerts_sent_at: new Date().toISOString() })
      .eq("id", salonId)
      .eq("owner_id", user.id)
      .is("alerts_sent_at", null)
      .gt("created_at", since)
      .select("name, city, daily_rate");
    if (claimError) throw new Error(`Claim failed: ${claimError.message}`);
    if (claimed.length === 0) return reply({ sent: 0 });
    const salon = claimed[0];

    const { data: alerts, error: alertsError } = await admin
      .from("city_alerts")
      .select("user:user_id(email, full_name)")
      .ilike("city", salon.city.replace(/[%_\\]/g, "\\$&"))
      .limit(200);
    if (alertsError) throw new Error(`Alert lookup failed: ${alertsError.message}`);

    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    const siteUrl = Deno.env.get("SITE_URL");
    const price = `£${(salon.daily_rate / 100).toFixed(2)}`;
    let sent = 0;

    for (const { user: person } of alerts as any[]) {
      if (!person?.email) continue;
      const { error } = await resend.emails.send({
        from: "Beauty Connect <send@info.prisma-innovation.com>",
        to: [person.email],
        subject: `A new space in ${salon.city}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <p>Hello ${escapeHtml(person.full_name || "there")},</p>
            <p><strong>${escapeHtml(salon.name)}</strong> has listed a chair in ${escapeHtml(salon.city)} at ${price} a day.</p>
            ${siteUrl ? `<p><a href="${escapeHtml(siteUrl)}/search">See it on Beauty Connect</a></p>` : ""}
            <p style="color: #666; font-size: 13px;">You asked for alerts for ${escapeHtml(salon.city)}. To stop them, remove the alert under Alerts on your dashboard.</p>
          </div>
        `,
      });
      if (error) console.error("[notify-new-salon] Email rejected:", error);
      else sent++;
    }

    return reply({ sent });
  } catch (error) {
    console.error("[notify-new-salon]", error);
    return reply({ error: "Could not send alerts" }, 500);
  }
});
