
import React, { useState, useEffect } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, addMonths, subMonths } from "date-fns";
import BookingDetailsDialog from "./BookingDetailsDialog";
import { useToast } from "@/hooks/use-toast";
import { getUserSalons, getSalonBookings, Booking } from "@/lib/supabase";

export default function SalonCalendarView({ onBackClick }: { onBackClick: () => void }) {
  const [currentMonth, setCurrentMonth] = React.useState<Date>(new Date());
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  
  useEffect(() => {
    const fetchSalonsAndBookings = async () => {
      try {
        const result = await getUserSalons();
        
        if (result.error) {
          console.error("Error fetching salons:", result.error);
          // Handle error
          return;
        }
        
        // Properly destructure the result with data property
        const salons = result.data || [];
        
        if (!salons || salons.length === 0) {
          setIsLoading(false);
          return;
        }
        
        // Use the first salon ID
        const salonId = salons[0].id;
        
        const { data: fetchedBookings, error } = await getSalonBookings(salonId);
        
        if (error) {
          console.error("Error fetching bookings:", error);
          toast({
            title: "Error loading bookings",
            description: "Could not load your salon bookings",
            variant: "destructive"
          });
        } else {
          setBookings(fetchedBookings || []);
        }
      } catch (error) {
        console.error("Unexpected error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSalonsAndBookings();
  }, []);
  
  const handlePreviousMonth = () => {
    setCurrentMonth(prev => subMonths(prev, 1));
  };
  
  const handleNextMonth = () => {
    setCurrentMonth(prev => addMonths(prev, 1));
  };

  // Function to check if a date has bookings
  const getBookingsForDate = (date: Date) => {
    return bookings.find(
      booking => {
        const bookingDate = booking.start_date ? new Date(booking.start_date) : null;
        return bookingDate &&
          bookingDate.getDate() === date.getDate() && 
          bookingDate.getMonth() === date.getMonth() && 
          bookingDate.getFullYear() === date.getFullYear();
      }
    );
  };
  
  // Function to count bookings for a specific date
  const countBookingsForDate = (date: Date) => {
    return bookings.filter(booking => {
      const bookingDate = booking.start_date ? new Date(booking.start_date) : null;
      return bookingDate &&
        bookingDate.getDate() === date.getDate() && 
        bookingDate.getMonth() === date.getMonth() && 
        bookingDate.getFullYear() === date.getFullYear();
    }).length;
  };
  
  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setDialogOpen(true);
  };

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
                  const bookingCount = countBookingsForDate(date);
                  return (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {date.getDate()}
                      {bookingCount > 0 && (
                        <div className="absolute bottom-0 left-0 right-0 flex justify-center">
                          <span className="text-[10px] bg-primary text-primary-foreground rounded-full px-1">
                            {bookingCount}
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
            {isLoading ? (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : bookings.length > 0 ? (
              <div className="space-y-3">
                {bookings.map((booking) => {
                  const bookingDate = booking.start_date ? new Date(booking.start_date) : null;
                  
                  return (
                    <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/5 transition-colors border">
                      <div>
                        <p className="font-medium">{booking.client_name || "Client"}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {bookingDate ? format(bookingDate, 'EEEE, MMMM d, yyyy') : "Date not specified"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {booking.salon_name || "Salon"} - {bookingDate ? format(bookingDate, 'h:mm a') : "Time not specified"}
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewDetails(booking)}
                      >
                        View Details
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-muted-foreground">No bookings found for this period.</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
      
      <BookingDetailsDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        booking={selectedBooking ? {
          id: selectedBooking.id,
          name: selectedBooking.client_name || "Client",
          space: selectedBooking.salon_name || "Salon",
          time: selectedBooking.start_date ? format(new Date(selectedBooking.start_date), 'h:mm a') : "",
          status: selectedBooking.status === "confirmed" ? "Confirmed" : "Pending",
          date: selectedBooking.start_date ? format(new Date(selectedBooking.start_date), 'EEEE, MMMM d, yyyy') : "",
          duration: "2 hours", // This would need to be calculated from start_date and end_date
          price: `$${((selectedBooking.amount || selectedBooking.payment_amount) / 100).toFixed(2)}`,
          email: selectedBooking.client_email || "",
          phone: selectedBooking.client_phone || ""
        } : null}
      />
    </Card>
  );
}
