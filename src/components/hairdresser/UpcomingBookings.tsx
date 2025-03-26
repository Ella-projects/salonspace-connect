
import React from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, ChevronRight } from "lucide-react";

export default function UpcomingBookings() {
  const bookings = [
    { title: "Hair Styling Studio", date: "Tomorrow, 10:00 AM", location: "Downtown" },
    { title: "Premium Salon Suite", date: "Friday, 2:00 PM", location: "Eastside" },
  ];

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="h-4 w-4 text-accent" />
          Upcoming Bookings
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {bookings.map((booking, i) => (
            <div key={i} className="flex gap-3 p-3 rounded-lg hover:bg-accent/5 transition-colors">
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
        </div>
      </CardContent>
      <CardFooter className="border-t px-6 py-4">
        <Button variant="ghost" size="sm" className="ml-auto">
          Manage bookings
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
