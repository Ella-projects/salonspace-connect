
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Calendar, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import SalonCalendarView from "./SalonCalendarView";
import BookingDetailsDialog from "./BookingDetailsDialog";
import CancelBookingButton, { canCancel } from "@/components/CancelBookingButton";
import ChairMarks from "./ChairMarks";
import { chairsTaken, formatBookingDates, formatBookingDuration } from "@/lib/bookingDates";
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
        const result = await getUserSalons();
        
        if (result.error) {
          console.error("Error fetching salons:", result.error);
          toast({
            title: "Error loading salons",
            description: "Could not load your salon listings",
            variant: "destructive"
          });
          setLoading(false);
          return;
        }
        
        setSalons(result.data || []);
        
        // If there are salons, fetch bookings for the first salon
        if (result.data && result.data.length > 0) {
          const bookingsResult = await getSalonBookings(result.data[0].id);
          
          if (bookingsResult.error) {
            console.error("Error fetching bookings:", bookingsResult.error);
          } else {
            setBookings(bookingsResult.data || []);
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
    <Card className="col-span-1 lg:col-span-2 lg:row-span-2 overflow-hidden">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-4 space-y-0 border-b p-6">
        <CardTitle className="text-lg font-medium">Bookings</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowCalendar(true)}>
            <Calendar className="mr-2 h-4 w-4" />
            View calendar
          </Button>
          <Button size="sm" className="bg-accent hover:bg-accent/90" asChild>
            <Link to="/list-salon">
              <PlusCircle className="mr-2 h-4 w-4" />
              Create listing
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : bookings.length > 0 ? (
          <ul className="divide-y">
            {bookings.map((booking) => (
              <li key={booking.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-6 py-4 md:grid-cols-[1.4fr_1fr_6rem_6rem_6rem_auto]">
                <div className="min-w-0">
                  <p className="font-medium">{formatBookingDates(booking)}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {booking.client_name || "Client"} · {formatBookingDuration(booking)}
                  </p>
                </div>
                <p className="hidden truncate text-sm text-muted-foreground md:block">{salons[0]?.name}</p>
                <div className="justify-self-end md:justify-self-start">
                  <ChairMarks taken={chairsTaken(booking, bookings)} total={salons[0]?.spaces || 1} />
                </div>
                <p className="text-sm tabular-nums md:text-right">
                  £{(booking.payment_amount / 100).toFixed(2)}
                </p>
                <p className="justify-self-end text-sm capitalize text-muted-foreground md:justify-self-start">
                  {booking.status}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="col-span-2 justify-self-start md:col-span-1"
                  onClick={() => handleViewDetails(booking)}
                >
                  View details
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-8 text-center text-muted-foreground">No bookings yet</p>
        )}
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
        action={selectedBooking && canCancel(selectedBooking) ? (
          <CancelBookingButton
            bookingId={selectedBooking.id}
            as="salon"
            onCancelled={() => {
              setBookings((all) =>
                all.map((b) => (b.id === selectedBooking.id ? { ...b, status: "cancelled" } : b))
              );
              setDialogOpen(false);
            }}
          />
        ) : null}
        booking={selectedBooking ? {
          id: selectedBooking.id,
          hairdresserId: selectedBooking.hairdresser_id,
          name: selectedBooking.client_name || "Client",
          space: salons[0]?.name || "Salon",
          time: selectedBooking.start_date ? new Date(selectedBooking.start_date).toLocaleTimeString() : "",
          status: selectedBooking.status,
          date: formatBookingDates(selectedBooking),
          duration: formatBookingDuration(selectedBooking),
          price: `£${(selectedBooking.amount || selectedBooking.payment_amount) / 100}`,
          email: selectedBooking.client_email || "",
          phone: selectedBooking.client_phone || ""
        } : null}
      />
    </Card>
  );
}
