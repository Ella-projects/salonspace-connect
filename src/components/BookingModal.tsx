
import { useState, useEffect } from "react";
import { X, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getSupabaseConfig, createBooking } from "@/lib/supabase";
import { usePayment } from "@/contexts/PaymentContext";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  salonName: string;
  salonId: string;
  salonOwnerId: string;
  price?: number;
}

export default function BookingModal({ 
  isOpen, 
  onClose, 
  salonName, 
  salonId,
  salonOwnerId,
  price 
}: BookingModalProps) {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const { initiatePayment, isProcessing } = usePayment();

  useEffect(() => {
    // Log Supabase configuration
    const config = getSupabaseConfig();
    console.log("Supabase configuration status:", config.isConfigured);
  }, []);

  const handleBooking = async () => {
    if (!date) {
      toast({
        title: "Please select a date",
        description: "You need to select a date for your booking",
        variant: "destructive",
      });
      return;
    }

    // Check if user is logged in
    if (!session) {
      toast({
        title: "Authentication required",
        description: "Please log in or sign up to confirm your booking",
        variant: "destructive",
      });
      
      // Close the modal and redirect to login
      onClose();
      navigate("/auth/login");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Use the provided price or default to 3500 cents ($35.00)
      const amount = price ?? 3500;
      const formattedDate = format(date, "MMM dd, yyyy");
      const description = `Salon Space: ${salonName} - ${formattedDate}`;
      
      // Generate a unique booking reference with slice(-6)
      const bookingReference = `${salonName}-${formattedDate}-${Date.now().toString().slice(-6)}`;
      
      console.log("Attempting to create booking with:", {
        salonId,
        date,
        amount,
        bookingReference
      });
      
      // Create the booking in the database
      if (profile?.role === "hairdresser") {
        const { success, error, booking } = await createBooking(
          salonId,
          date,
          null, // No specific time for now
          amount,
          bookingReference
        );
        
        if (success) {
          toast({
            title: "Booking created",
            description: "Your booking has been successfully created and a conversation with the salon owner has been initialized.",
          });
          
          // Close modal before payment to avoid UI confusion
          onClose();
          
          // Proceed to payment after booking is confirmed
          await initiatePayment(amount, description);
        } else {
          console.error("Failed to create booking:", error);
          toast({
            title: "Booking Error",
            description: "Failed to create your booking. Please try again.",
            variant: "destructive",
          });
          setIsSubmitting(false);
          return;
        }
      } else {
        toast({
          title: "Role Error",
          description: "Only hairdressers can book salon spaces.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }
    } catch (error) {
      console.error("Booking/payment error:", error);
      toast({
        title: "Booking Error",
        description: "There was an issue processing your booking. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Book Appointment</DialogTitle>
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute right-4 top-4" 
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <div className="py-4">
          <h3 className="font-medium mb-3">{salonName}</h3>
          
          <div className="mb-4 flex flex-col gap-1.5">
            <p className="text-sm text-muted-foreground">Select a date for your appointment:</p>
            <div className="border rounded-md p-3 flex justify-center">
              <CalendarComponent
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md"
                disabled={(date) => {
                  // Disable dates in the past
                  return date < new Date(new Date().setHours(0, 0, 0, 0));
                }}
                initialFocus
              />
            </div>
          </div>
          
          {date && (
            <div className="bg-accent/10 p-3 rounded-md flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-accent" />
              <span>Your appointment: <strong>{format(date, "EEEE, MMMM do, yyyy")}</strong></span>
            </div>
          )}

          {!session && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 text-sm">
              <p className="font-medium">You'll need to sign in</p>
              <p className="mt-1">Please log in or sign up to confirm your booking.</p>
            </div>
          )}

          {session && date && price && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md text-green-800 text-sm">
              <p className="font-medium">Booking Fee: ${(price / 100).toFixed(2)}</p>
              <p className="mt-1">You'll be directed to Stripe Checkout after confirming.</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting || isProcessing}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleBooking}
            disabled={!date || isSubmitting || isProcessing}
            className="min-w-[120px]"
          >
            {isSubmitting || isProcessing ? "Processing..." : "Confirm & Pay"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
