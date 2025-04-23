
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building, PlusCircle, Calendar, ChevronRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import SalonCalendarView from "./SalonCalendarView";
import BookingDetailsDialog from "./BookingDetailsDialog";
import { useToast } from "@/hooks/use-toast";
import { getUserSalons, getSalonBookings, Salon, Booking } from "@/lib/supabase";

export default function ManageSalonCard() {
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [salons, setSalons] = useState<Salon[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const { toast } = useToast();
  
  useEffect(() => {
    const fetchSalonsAndBookings = async () => {
      try {
        const { data: userSalons, error: salonError } = await getUserSalons();
        
        if (salonError) {
          console.error("Error fetching salons:", salonError);
          toast({
            title: "Error loading salons",
            description: "Could not load your salon listings",
            variant: "destructive"
          });
          setLoading(false);
          return;
        }
        
        setSalons(userSalons || []);
        
        // If there are salons, fetch bookings for the first salon
        if (userSalons && userSalons.length > 0) {
          const { data: salonBookings, error: bookingsError } = await getSalonBookings(userSalons[0].id);
          
          if (bookingsError) {
            console.error("Error fetching bookings:", bookingsError);
          } else {
            setBookings(salonBookings || []);
          }
        }
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching salon data:", error);
        setLoading(false);
      }
    };
    
    fetchSalonsAndBookings();
  }, [toast]);
  
  const handleViewDetails = (booking: Booking) => {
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-4">Latest Bookings</h3>
            <div className="space-y-3">
              {loading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : bookings.length > 0 ? (
                bookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/5 rounded-lg p-2 shrink-0">
                        <Clock className="h-5 w-5 text-primary/70" />
                      </div>
                      <div>
                        <p className="font-medium">{booking.client_name || "Client"}</p>
                        <div className="flex flex-col sm:flex-row sm:gap-3">
                          <p className="text-sm text-muted-foreground">{booking.salon_name || "Salon"}</p>
                          <p className="text-sm text-muted-foreground">
                            {booking.start_date ? new Date(booking.start_date).toLocaleString() : "Date not specified"}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`text-sm px-2 py-1 rounded-full ${
                        booking.status === "confirmed" 
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                      }`}>
                        {booking.status === "confirmed" ? "Confirmed" : "Pending"}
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
                ))
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted-foreground">No bookings found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t px-6 py-4">
        <Button variant="ghost" size="sm" className="ml-auto" asChild>
          <Link to="/salon-listings">
            View all listings
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
      
      <BookingDetailsDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        booking={selectedBooking ? {
          id: selectedBooking.id,
          name: selectedBooking.client_name || "Client",
          space: selectedBooking.salon_name || "Salon",
          time: selectedBooking.start_date ? new Date(selectedBooking.start_date).toLocaleTimeString() : "",
          status: selectedBooking.status === "confirmed" ? "Confirmed" : "Pending",
          date: selectedBooking.start_date ? new Date(selectedBooking.start_date).toLocaleDateString() : "",
          duration: "2 hours", // This would need to be calculated from start_date and end_date
          price: `$${(selectedBooking.amount || selectedBooking.payment_amount) / 100}`,
          email: selectedBooking.client_email || "",
          phone: selectedBooking.client_phone || ""
        } : null}
      />
    </Card>
  );
}
