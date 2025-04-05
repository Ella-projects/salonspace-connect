
import React, { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, addMonths, subMonths } from "date-fns";
import BookingDetailsDialog from "./BookingDetailsDialog";
import { useToast } from "@/hooks/use-toast";

// Mock data for bookings
const mockBookings = [
  { 
    id: "cal1", 
    date: new Date(2025, 3, 6), 
    count: 3,
    name: "Emma Wilson",
    space: "Premium Studio",
    time: "April 6, 10:00 AM",
    status: "Confirmed" as const,
    duration: "1.5 hours",
    price: "$95.00",
    email: "emma.w@example.com",
    phone: "+1 (555) 234-5678"
  },
  { 
    id: "cal2", 
    date: new Date(2025, 3, 8), 
    count: 2,
    name: "Robert Davis",
    space: "Deluxe Suite",
    time: "April 8, 2:30 PM",
    status: "Pending" as const,
    duration: "2 hours",
    price: "$110.00",
    email: "robert.d@example.com",
    phone: "+1 (555) 876-5432"
  },
  { 
    id: "cal3", 
    date: new Date(2025, 3, 10), 
    count: 1,
    name: "Sarah Johnson",
    space: "Standard Salon",
    time: "April 10, 11:15 AM",
    status: "Confirmed" as const,
    duration: "1 hour",
    price: "$65.00",
    email: "sarah.j@example.com",
    phone: "+1 (555) 345-6789"
  },
  { 
    id: "cal4", 
    date: new Date(2025, 3, 15), 
    count: 4,
    name: "Michael Brown",
    space: "Premium Studio",
    time: "April 15, 3:00 PM",
    status: "Confirmed" as const,
    duration: "2 hours",
    price: "$130.00",
    email: "michael.b@example.com",
    phone: "+1 (555) 567-8901"
  },
  { 
    id: "cal5", 
    date: new Date(2025, 3, 22), 
    count: 2,
    name: "Jessica Taylor",
    space: "Deluxe Suite",
    time: "April 22, 1:00 PM",
    status: "Pending" as const,
    duration: "1.5 hours",
    price: "$90.00",
    email: "jessica.t@example.com",
    phone: "+1 (555) 678-9012"
  },
  { 
    id: "cal6", 
    date: new Date(2025, 3, 25), 
    count: 3,
    name: "David Wilson",
    space: "Standard Salon",
    time: "April 25, 9:30 AM",
    status: "Confirmed" as const,
    duration: "1 hour",
    price: "$70.00",
    email: "david.w@example.com",
    phone: "+1 (555) 789-0123"
  },
];

export default function SalonCalendarView({ onBackClick }: { onBackClick: () => void }) {
  const [currentMonth, setCurrentMonth] = React.useState<Date>(new Date());
  const [selectedBooking, setSelectedBooking] = useState<typeof mockBookings[0] | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  
  const handlePreviousMonth = () => {
    setCurrentMonth(prev => subMonths(prev, 1));
  };
  
  const handleNextMonth = () => {
    setCurrentMonth(prev => addMonths(prev, 1));
  };

  // Function to check if a date has bookings
  const getBookingsForDate = (date: Date) => {
    return mockBookings.find(
      booking => 
        booking.date.getDate() === date.getDate() && 
        booking.date.getMonth() === date.getMonth() && 
        booking.date.getFullYear() === date.getFullYear()
    );
  };
  
  const handleViewDetails = (booking: typeof mockBookings[0]) => {
    setSelectedBooking(booking);
    setDialogOpen(true);
  };

  // Convert selected booking to match the BookingDetailsDialog expected format
  const formattedBooking = selectedBooking ? {
    ...selectedBooking,
    date: format(selectedBooking.date, 'EEEE, MMMM d, yyyy')
  } : null;

  return (
    <Card className="col-span-1 lg:col-span-2 lg:row-span-2 animate-fade-in overflow-hidden">
      <CardHeader className="bg-accent/5 pb-6 flex flex-row justify-between items-center">
        <div>
          <CardTitle className="flex items-center gap-2">
            Salon Calendar
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            View and manage your salon bookings
          </p>
        </div>
        <Button variant="outline" onClick={onBackClick}>
          Back to Dashboard
        </Button>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Calendar navigation */}
          <div className="flex items-center justify-between">
            <Button variant="outline" size="icon" onClick={handlePreviousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-xl font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <Button variant="outline" size="icon" onClick={handleNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Calendar */}
          <div className="flex justify-center">
            <Calendar 
              mode="default"
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              className="rounded-md border max-w-sm mx-auto pointer-events-auto"
              components={{
                DayContent: ({ date, ...props }) => {
                  const booking = getBookingsForDate(date);
                  return (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {date.getDate()}
                      {booking && (
                        <div className="absolute bottom-0 left-0 right-0 flex justify-center">
                          <span className="text-[10px] bg-primary text-primary-foreground rounded-full px-1">
                            {booking.count}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                },
              }}
            />
          </div>
          
          {/* Legend */}
          <div className="flex justify-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-primary"></div>
              <span>Booking count</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-accent"></div>
              <span>Today</span>
            </div>
          </div>
          
          {/* Daily bookings list */}
          <div>
            <h3 className="text-lg font-medium mb-4">Upcoming Bookings</h3>
            <div className="space-y-3">
              {mockBookings.map((booking, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/5 transition-colors border">
                  <div>
                    <p className="font-medium">{booking.name}</p>
                    <p className="text-sm text-muted-foreground mt-1">{format(booking.date, 'EEEE, MMMM d, yyyy')}</p>
                    <p className="text-sm text-muted-foreground">{booking.space} - {booking.time.split(',')[1]}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleViewDetails(booking)}
                  >
                    View Details
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
      
      <BookingDetailsDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        booking={formattedBooking}
      />
    </Card>
  );
}
