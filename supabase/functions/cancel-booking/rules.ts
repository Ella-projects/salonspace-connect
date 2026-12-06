// Who gets what back when a booking is cancelled. Amounts are in pence.

export type CancelledBy = "hairdresser" | "salon";

// Hours from now until midnight, UK time, at the start of the first booked day
export function hoursUntil(bookingDate: string, now = new Date()) {
  const uk = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now).map((part) => [part.type, part.value])
  );
  const ukNow = Date.UTC(+uk.year, +uk.month - 1, +uk.day, +uk.hour, +uk.minute);
  return (Date.parse(`${bookingDate}T00:00:00Z`) - ukNow) / 3_600_000;
}

// salonAmount is the day rate total; amountPaid also includes the service fee.
// Returns null once the booking has started, when it can no longer be cancelled.
export function refundFor(by: CancelledBy, hours: number, salonAmount: number, amountPaid: number) {
  if (hours <= 0) return null;
  // The salon let them down: everything back, including the service fee
  if (by === "salon") return amountPaid;
  if (hours >= 7 * 24) return salonAmount;
  if (hours >= 2 * 24) return Math.round(salonAmount / 2);
  return 0;
}
