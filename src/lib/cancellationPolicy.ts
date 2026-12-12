// Keep in step with supabase/functions/cancel-booking/rules.ts, which does the refunding
export const cancellationPolicy =
  "Cancel 7 days or more before your booking starts and the booking price is refunded. From 2 to 7 days before, half the price is refunded. Under 2 days, there is no refund. The service fee is not refunded. If the salon cancels, you get everything back, including the service fee.";
