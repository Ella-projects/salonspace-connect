import { TabsList, TabsTrigger } from "@/components/ui/tabs";

export type RateTab = "daily" | "weekly" | "hourly";

const labels: Record<RateTab, string> = { daily: "Daily", weekly: "Weekly", hourly: "Hourly" };

// The three pricing tabs, each showing its price so all can be seen at once
export default function RateTabsList({ rates }: { rates: Record<RateTab, unknown> }) {
  return (
    <TabsList className="grid h-auto w-full grid-cols-3">
      {(Object.keys(labels) as RateTab[]).map((tab) => (
        <TabsTrigger key={tab} value={tab} className="flex-col gap-0.5 py-2">
          <span>{labels[tab]}</span>
          <span className="text-xs font-normal tabular-nums text-muted-foreground">
            {rates[tab] ? `£${rates[tab]}` : tab === "daily" ? "Required" : "Optional"}
          </span>
        </TabsTrigger>
      ))}
    </TabsList>
  );
}
