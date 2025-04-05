
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building, PlusCircle, Calendar, CreditCard, ChevronRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import SalonCalendarView from "./SalonCalendarView";
import BookingDetailsDialog from "./BookingDetailsDialog";
import { useToast } from "@/hooks/use-toast";

// Mock data for bookings
const mockBookings = [
  { 
    id: "b1", 
    name: "Alex Johnson", 
    space: "Studio 5", 
    time: "Today, 2:00 PM", 
    status: "Confirmed" as const,
    date: "Today, April 5, 2025",
    duration: "2 hours",
    price: "$120.00",
    email: "alex.johnson@example.com",
    phone: "+1 (555) 123-4567"
  },
  { 
    id: "b2", 
    name: "Maria Garcia", 
    space: "Deluxe Suite", 
    time: "Tomorrow, 10:00 AM", 
    status: "Pending" as const,
    date: "Tomorrow, April 6, 2025",
    duration: "1.5 hours",
    price: "$90.00",
    email: "maria.g@example.com",
    phone: "+1 (555) 987-6543"
  },
  { 
    id: "b3", 
    name: "John Smith", 
    space: "Modern Space", 
    time: "Friday, 3:30 PM", 
    status: "Confirmed" as const,
    date: "Friday, April 10, 2025",
    duration: "1 hour",
    price: "$75.00",
    email: "john.smith@example.com",
    phone: "+1 (555) 456-7890"
  },
];

export default function ManageSalonCard() {
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<typeof mockBookings[0] | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  
  const handleViewDetails = (booking: typeof mockBookings[0]) => {
    setSelectedBooking(booking);
    setDialogOpen(true);
  };
  
  if (showCalendar) {
    return <SalonCalendarView onBackClick={() => setShowCalendar(false)} />;
  }
  
  return (
    <Card className="col-span-1 lg:col-span-2 lg:row-span-2 animate-fade-in overflow-hidden">
      <CardHeader className="bg-accent/5 pb-6">
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Manage Your Salon
        </CardTitle>
        <CardDescription>
          Create and edit listings, manage bookings and client relationships
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button className="bg-accent hover:bg-accent/90 h-10" asChild>
              <Link to="/list-salon">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create Listing
              </Link>
            </Button>
            <Button 
              variant="outline" 
              className="h-10" 
              onClick={() => setShowCalendar(true)}
            >
              <Calendar className="mr-2 h-4 w-4" />
              View Calendar
            </Button>
            <Button variant="outline" className="h-10">
              <CreditCard className="mr-2 h-4 w-4" />
              Payments
            </Button>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-4">Latest Bookings</h3>
            <div className="space-y-3">
              {mockBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/5 rounded-lg p-2 shrink-0">
                      <Clock className="h-5 w-5 text-primary/70" />
                    </div>
                    <div>
                      <p className="font-medium">{booking.name}</p>
                      <div className="flex flex-col sm:flex-row sm:gap-3">
                        <p className="text-sm text-muted-foreground">{booking.space}</p>
                        <p className="text-sm text-muted-foreground">{booking.time}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`text-sm px-2 py-1 rounded-full ${booking.status === "Confirmed" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"}`}>
                      {booking.status}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleViewDetails(booking)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-4">Your Top Listings</h3>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { name: "Premium Studio", bookings: "5 this week", occupancy: "80%" },
                { name: "Deluxe Suite", bookings: "3 this week", occupancy: "60%" },
                { name: "Standard Salon", bookings: "7 this week", occupancy: "90%" },
              ].map((listing, i) => (
                <Card key={i} className="shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{listing.name}</p>
                        <p className="text-sm text-muted-foreground mt-1">{listing.bookings}</p>
                      </div>
                      <div className="text-sm font-medium text-accent">{listing.occupancy}</div>
                    </div>
                    <Button variant="ghost" size="sm" className="w-full mt-2 flex justify-between">
                      View Details <ChevronRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t px-6 py-4">
        <Button variant="ghost" size="sm" className="ml-auto">
          View all listings
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardFooter>
      
      <BookingDetailsDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        booking={selectedBooking}
      />
    </Card>
  );
}
