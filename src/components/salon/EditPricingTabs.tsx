import { forwardRef, useImperativeHandle, useState } from "react";
import { flushSync } from "react-dom";
import { PoundSterling } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import RateTabsList, { type RateTab } from "@/components/salon/RateTabsList";
import { hourLabel } from "@/lib/hours";
import type { Salon } from "@/lib/supabase";

export interface EditPricingHandle {
  show: (tab: RateTab) => void;
}

const pounds = (pence: number | null | undefined) => (pence ? (pence / 100).toFixed(2) : "");

// The rates in the edit-salon form. Field names are read with FormData when the form is saved.
const EditPricingTabs = forwardRef<EditPricingHandle, { salon: Salon }>(({ salon }, ref) => {
  const [tab, setTab] = useState<RateTab>("daily");
  const [rates, setRates] = useState({
    daily: pounds(salon.daily_rate),
    weekly: pounds(salon.weekly_rate),
    hourly: pounds(salon.hourly_rate),
  });
  useImperativeHandle(ref, () => ({ show: setTab }));

  // The browser can only point at a field it can see, so open its tab first
  const reveal = (hidden: RateTab) => () => flushSync(() => setTab(hidden));
  const panel = "pt-2 data-[state=inactive]:hidden";

  const rateInput = (id: string, rate: RateTab, required = false) => (
    <div className="relative">
      <PoundSterling className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
      <Input
        id={id}
        name={id}
        type="number"
        step="0.01"
        min="0.01"
        placeholder="0.00"
        className="pl-10"
        value={rates[rate]}
        onChange={(event) => setRates((current) => ({ ...current, [rate]: event.target.value }))}
        required={required}
      />
    </div>
  );

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as RateTab)}>
      <RateTabsList rates={rates} />

      {/* All three stay mounted so every rate is in the form when it is saved */}
      <TabsContent value="daily" forceMount className={panel} onInvalidCapture={reveal("daily")}>
        <Label htmlFor="price">Daily rate (£)</Label>
        {rateInput("price", "daily", true)}
      </TabsContent>

      <TabsContent value="weekly" forceMount className={panel} onInvalidCapture={reveal("weekly")}>
        <Label htmlFor="weekly-price">Weekly rate (£, optional)</Label>
        {rateInput("weekly-price", "weekly")}
        <p className="mt-1 text-sm text-muted-foreground">The price for each 7 days booked, if lower than 7 day rates</p>
      </TabsContent>

      <TabsContent value="hourly" forceMount className={`space-y-3 ${panel}`} onInvalidCapture={reveal("hourly")}>
        <p className="text-sm text-muted-foreground">
          Let hairdressers book by the hour inside your opening hours. Leave all three empty to skip
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="hourly-price">Rate per hour (£)</Label>
            {rateInput("hourly-price", "hourly")}
          </div>
          {([
            ["open-hour", "Opens", salon.open_hour, 0],
            ["close-hour", "Closes", salon.close_hour, 1],
          ] as const).map(([id, label, value, first]) => (
            <div key={id}>
              <Label htmlFor={id}>{label}</Label>
              <select
                id={id}
                name={id}
                defaultValue={value ?? ""}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">-</option>
                {Array.from({ length: 24 }, (_, index) => index + first).map((hour) => (
                  <option key={hour} value={hour}>{hourLabel(hour)}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </TabsContent>
    </Tabs>
  );
});
EditPricingTabs.displayName = "EditPricingTabs";

export default EditPricingTabs;
