
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { createBooking } from "@/lib/supabase";
import { format, parseISO, addDays } from "date-fns";

export default function PaymentSuccessPage() {
  const [isProcessing, setIsProcessing] = useState(true);
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const createBookingFromStorage = async () => {
      try {
        // Retrieve booking details from session storage
        const storedBookingStr = sessionStorage.getItem("pendingBooking");
        if (!storedBookingStr) {
          console.error("No pending booking found in session storage");
          setIsProcessing(false);
          return;
        }

        const storedBooking = JSON.parse(storedBookingStr);
        console.log("Retrieved stored booking:", storedBooking);
        setBookingDetails(storedBooking);

        // Date handling based on booking mode (single or range)
        let startDate: Date;
        let endDate: Date | null = null;
        
        if (storedBooking.bookingMode === "range" && storedBooking.dateRangeFrom && storedBooking.dateRangeTo) {
          // Handle date range booking
          startDate = parseISO(storedBooking.dateRangeFrom);
          endDate = parseISO(storedBooking.dateRangeTo);
        } else {
          // Handle single day booking
          startDate = storedBooking.date ? parseISO(storedBooking.date) : new Date();
        }

        // Create the booking in the database
        const result = await createBooking(
          storedBooking.salonId,
          startDate,
          endDate,
          null, // booking time is optional and set to null here
          storedBooking.amount,
          storedBooking.bookingReference
        );

        if (result.success) {
          console.log("Booking created successfully:", result.booking);
          toast({
            title: "Booking Confirmed!",
            description: "Your salon space has been booked.",
          });
          
          // Clear the pending booking from session storage
          sessionStorage.removeItem("pendingBooking");
        } else {
          console.error("Error creating booking:", result.error);
          toast({
            title: "Booking Error",
            description: "Payment was successful but we couldn't create your booking. Our team has been notified.",
            variant: "destructive",
          });
        }
        
        setIsProcessing(false);
      } catch (error) {
        console.error("Error processing booking after payment:", error);
        toast({
          title: "Processing Error",
          description: "There was an issue confirming your booking. Please contact support.",
          variant: "destructive",
        });
        setIsProcessing(false);
      }
    };

    createBookingFromStorage();
  }, [toast]);

  const formatBookingPeriod = () => {
    if (!bookingDetails) return "";
    
    if (bookingDetails.bookingMode === "range" && bookingDetails.dateRangeFrom && bookingDetails.dateRangeTo) {
      const from = parseISO(bookingDetails.dateRangeFrom);
      const to = parseISO(bookingDetails.dateRangeTo);
      return `${format(from, "MMMM d")} - ${format(to, "MMMM d, yyyy")}`;
    } else if (bookingDetails.date) {
      return format(parseISO(bookingDetails.date), "MMMM d, yyyy");
    }
    
    return "";
  };

  const handleViewBookings = () => {
    navigate("/hairdresser-dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-card shadow-lg rounded-lg p-8 border border-border">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-semibold">Payment Successful!</h1>
          
          {isProcessing ? (
            <div className="mt-4">
              <p className="text-muted-foreground">Finalizing your booking...</p>
              <div className="mt-4 flex justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            </div>
          ) : (
            <>
              <p className="mt-2 text-muted-foreground">
                Thank you for your payment. Your booking has been confirmed.
              </p>
              
              {bookingDetails && (
                <div className="mt-6 bg-accent/10 rounded-lg p-4 text-left">
                  <h3 className="font-medium text-lg mb-2">Booking Details</h3>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Salon:</span>
                      <span className="font-medium">{bookingDetails.salonName}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date{bookingDetails.bookingMode === "range" ? "s" : ""}:</span>
                      <span className="font-medium">{formatBookingPeriod()}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {bookingDetails.bookingMode === "range" 
                          ? `Duration (${bookingDetails.daysCount} day${bookingDetails.daysCount > 1 ? 's' : ''}):`
                          : "Amount:"
                        }
                      </span>
                      <span className="font-medium">£{(bookingDetails.amount / 100).toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Reference:</span>
                      <span className="font-medium">{bookingDetails.bookingReference}</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="mt-6">
                <Button onClick={handleViewBookings} className="w-full">
                  View My Bookings
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
