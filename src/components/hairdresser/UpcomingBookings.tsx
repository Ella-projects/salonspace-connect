
import React, { useState, useEffect } from "react";
import { Clock, MapPin } from "lucide-react";
import { getHairdresserBookings } from "@/lib/supabase";
import { formatBookingDates } from "@/lib/bookingDates";
import { format, isToday, isTomorrow, parseISO } from "date-fns";

export default function UpcomingBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await getHairdresserBookings();
        console.log("Fetched bookings:", data);
        setBookings(data);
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

  return (
    <div className="space-y-4">
      {bookings.length > 0 ? (
        bookings.map((booking) => (
          <div key={booking.id} className="flex gap-3 p-3 rounded-lg hover:bg-accent/5 transition-colors border border-border">
            <div className="bg-primary/5 rounded-lg p-2 shrink-0">
              <Clock className="h-5 w-5 text-primary/70" />
            </div>
            <div>
              <p className="font-medium">{booking.salon?.name || "Unnamed Salon"}</p>
              <p className="text-sm text-muted-foreground">
                {booking.booking_date_to
                  ? formatBookingDates(booking)
                  : formatBookingDate(booking.booking_date)}
                {booking.booking_time && `, ${booking.booking_time}`}
              </p>
              <div className="flex items-center mt-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 mr-1" /> {booking.salon?.city || "Unknown location"}
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8">
          <p className="text-muted-foreground">You don't have any upcoming bookings.</p>
        </div>
      )}
    </div>
  );
}
