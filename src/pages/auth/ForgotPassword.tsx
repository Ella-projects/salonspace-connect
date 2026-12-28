import { useState } from "react";
import { Link } from "react-router-dom";
import AuthShell from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    setSending(false);
    if (error) setError("We could not send the email. Wait a minute and try again");
    else setSent(true);
  };

  return (
    <AuthShell title="Reset your password" intro="We'll email you a link to choose a new one">
      {sent ? (
        // Same message whether or not the account exists
        <p className="text-center">If there is an account for {email.trim()}, a reset link is on its way. Check your spam folder too.</p>
      ) : (
        <form onSubmit={send} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={sending}>
            {sending ? "Sending" : "Send reset link"}
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm">
        <Link to="/auth/login" className="font-medium text-accent hover:underline">Back to log in</Link>
      </p>
    </AuthShell>
  );
}
