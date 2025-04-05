
import React from "react";
import { Clock, MapPin } from "lucide-react";

export default function UpcomingBookings() {
  const bookings = [
    { title: "Hair Styling Studio", date: "Tomorrow, 10:00 AM", location: "Downtown" },
    { title: "Premium Salon Suite", date: "Friday, 2:00 PM", location: "Eastside" },
  ];

  return (
    <div className="space-y-4">
      {bookings.map((booking, i) => (
        <div key={i} className="flex gap-3 p-3 rounded-lg hover:bg-accent/5 transition-colors border border-border">
          <div className="bg-primary/5 rounded-lg p-2 shrink-0">
            <Clock className="h-5 w-5 text-primary/70" />
          </div>
          <div>
            <p className="font-medium">{booking.title}</p>
            <p className="text-sm text-muted-foreground">{booking.date}</p>
            <div className="flex items-center mt-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 mr-1" /> {booking.location}
            </div>
          </div>
        </div>
      ))}
      
      {bookings.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">You don't have any upcoming bookings.</p>
        </div>
      )}
    </div>
  );
}
