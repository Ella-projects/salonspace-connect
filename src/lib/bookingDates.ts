import { differenceInCalendarDays, eachDayOfInterval, format, isWithinInterval, parseISO, startOfDay } from "date-fns";

// booking_date_to is empty for a single day booking
type BookingDays = { booking_date: string; booking_date_to?: string | null };

const range = ({ booking_date, booking_date_to }: BookingDays) => ({
  start: parseISO(booking_date),
  end: parseISO(booking_date_to || booking_date),
});

export function formatBookingDates(booking: BookingDays, pattern = "EEE, MMM d, yyyy") {
  const { start, end } = range(booking);
  const from = format(start, pattern);
  return booking.booking_date_to ? `${from} to ${format(end, pattern)}` : from;
}

export function formatBookingDuration(booking: BookingDays) {
  const { start, end } = range(booking);
  const days = differenceInCalendarDays(end, start) + 1;
  return `${days} ${days === 1 ? "day" : "days"}`;
}

export function bookingCoversDay(booking: BookingDays, day: Date) {
  return isWithinInterval(startOfDay(day), range(booking));
}

// The most chairs in use on any one day of this booking
export function chairsTaken(booking: BookingDays, all: (BookingDays & { status?: string })[]) {
  const active = all.filter((other) => other.status !== "cancelled");
  return Math.max(
    ...eachDayOfInterval(range(booking)).map(
      (day) => active.filter((other) => bookingCoversDay(other, day)).length
    )
  );
}
