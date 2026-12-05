// Keep in step with supabase/functions/cancel-booking/rules.ts, which does the refunding
export const cancellationPolicy =
  "Cancel 7 days or more before your first day and the day rate is refunded. From 2 to 7 days before, half the day rate is refunded. Under 2 days, there is no refund. The service fee is not refunded. If the salon cancels, you get everything back, including the service fee.";
