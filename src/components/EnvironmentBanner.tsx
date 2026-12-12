// Shown on every site that is not production, so test and live are never mixed up
export default function EnvironmentBanner() {
  if (import.meta.env.VITE_APP_ENV === "production") return null;
  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-[100] rounded-md border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
      Test site. Payments use Stripe test mode
    </div>
  );
}
