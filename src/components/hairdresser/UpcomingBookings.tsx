
import React, { useState, useEffect } from "react";
import BookedDocuments from "@/components/BookedDocuments";
import CancelBookingButton, { canCancel } from "@/components/CancelBookingButton";
import { getHairdresserBookings, getReviewedBookingIds } from "@/lib/supabase";
import ReviewButton from "@/components/hairdresser/ReviewButton";
import { formatBookingDates, formatBookingDuration } from "@/lib/bookingDates";
import { format, isToday, isTomorrow, parseISO } from "date-fns";

export default function UpcomingBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [showDocumentsFor, setShowDocumentsFor] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await getHairdresserBookings();
        console.log("Fetched bookings:", data);
        setBookings(data);
        setReviewed(await getReviewedBookingIds());
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const formatBookingDate = (dateString) => {
    try {
      const date = parseISO(dateString);
      if (isToday(date)) {
        return "Today";
      } else if (isTomorrow(date)) {
        return "Tomorrow";
      } else {
        return format(date, "EEE, MMM d, yyyy");
      }
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (bookings.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">No bookings yet</p>;
  }

  return (
    <ul className="divide-y">
      {bookings.map((booking) => (
        <li key={booking.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-6 py-4">
          <p className="font-medium">
            {booking.booking_date_to
              ? formatBookingDates(booking)
              : formatBookingDate(booking.booking_date)}
          </p>
          <p className="text-right text-sm tabular-nums">£{(booking.payment_amount / 100).toFixed(2)}</p>
          <p className="truncate text-sm text-muted-foreground">
            {booking.salon?.name || "Unnamed salon"} · {booking.salon?.city || "Unknown location"} · {formatBookingDuration(booking)}
          </p>
          <p className="text-right text-sm capitalize text-muted-foreground">{booking.status}</p>
          {booking.status !== "cancelled" && booking.salon?.owner_id && (
            <div className="col-span-2">
              <button
                type="button"
                className="text-sm text-muted-foreground underline"
                onClick={() => setShowDocumentsFor(showDocumentsFor === booking.id ? null : booking.id)}
              >
                {showDocumentsFor === booking.id ? "Hide salon documents" : "Salon documents"}
              </button>
              {showDocumentsFor === booking.id && (
                <div className="mt-3">
                  <BookedDocuments source="salon" ownerId={booking.salon.owner_id} heading="Documents from the salon" />
                </div>
              )}
            </div>
          )}
          {booking.status === "confirmed" &&
            (booking.booking_date_to || booking.booking_date) < format(new Date(), "yyyy-MM-dd") && (
              <div className="col-span-2">
                {reviewed.includes(booking.id) ? (
                  <p className="text-sm text-muted-foreground">Reviewed</p>
                ) : (
                  <ReviewButton
                    bookingId={booking.id}
                    salonId={booking.salon_id}
                    salonName={booking.salon?.name || "this salon"}
                    hairdresserId={booking.hairdresser_id}
                    onReviewed={() => setReviewed((ids) => [...ids, booking.id])}
                  />
                )}
              </div>
            )}
          {canCancel(booking) && (
            <div className="col-span-2">
              <CancelBookingButton
                bookingId={booking.id}
                as="hairdresser"
                onCancelled={() =>
                  setBookings((all) =>
                    all.map((b) => (b.id === booking.id ? { ...b, status: "cancelled" } : b))
                  )
                }
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
