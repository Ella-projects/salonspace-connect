import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

// Where the link in the reset email lands. The link signs the person in, then they pick a password.
export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [link, setLink] = useState<"checking" | "ok" | "expired">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // getSession waits for the client to finish reading the link
    supabase.auth.getSession().then(({ data }) => setLink(data.session ? "ok" : "expired"));
  }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirm) return setError("The passwords do not match");
    setSaving(true);
    setError("");
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) return setError(error.message);
    toast({ title: "Password changed" });
    // The log in page sends a signed-in person on to their dashboard
    navigate("/auth/login", { replace: true });
  };

  return (
    <AuthShell title="Choose a new password" intro="At least 8 characters">
      {link === "checking" && <p className="text-center text-muted-foreground">Checking your link</p>}
      {link === "expired" && (
        <p className="text-center">
          This link has expired or was already used.{" "}
          <Link to="/auth/forgot-password" className="font-medium text-accent hover:underline">Send a new one</Link>
        </p>
      )}
      {link === "ok" && (
        <form onSubmit={save} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">Type it again</Label>
            <Input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={saving}>
            {saving ? "Saving" : "Save password"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
