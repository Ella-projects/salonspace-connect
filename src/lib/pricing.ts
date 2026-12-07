// What a booking of `days` costs, in pence. Keep identical to supabase/functions/_shared/pricing.ts.
// Each full 7 days costs the weekly rate when there is one and it is cheaper than 7 day rates;
// the days left over cost the day rate, but never more than a week would.
export function priceFor(days: number, dailyRate: number, weeklyRate?: number | null) {
  if (!weeklyRate || weeklyRate >= dailyRate * 7) return dailyRate * days;
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  return weeks * weeklyRate + Math.min(rest * dailyRate, weeklyRate);
}
