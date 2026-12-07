import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { CityAlert, addAlert, getAlerts, removeAlert } from "@/lib/supabase";

export default function AlertsCard({ userId }: { userId: string }) {
  const [alerts, setAlerts] = useState<CityAlert[]>([]);
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const load = () => getAlerts().then(setAlerts);
  useEffect(() => {
    load();
  }, []);

  const fail = (error: unknown) =>
    toast({
      title: "Something went wrong",
      description: error instanceof Error ? error.message : "Please try again",
      variant: "destructive",
    });

  const add = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await addAlert(userId, city);
      setCity("");
      await load();
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await removeAlert(id);
      await load();
    } catch (error) {
      fail(error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-medium">Alerts</CardTitle>
        <CardDescription>
          Get an email when a salon lists a space in a city. You can have up to 5.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {alerts.length > 0 && (
          <ul className="divide-y rounded-md border">
            {alerts.map((alert) => (
              <li key={alert.id} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm">{alert.city}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => remove(alert.id)}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={add} className="flex gap-2">
          <Input
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="City"
            aria-label="City"
            required
            minLength={2}
            maxLength={100}
          />
          <Button type="submit" disabled={busy}>
            Add alert
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
