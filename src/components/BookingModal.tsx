
import { useState, useEffect } from "react";
import { X, Calendar, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getSupabaseConfig } from "@/lib/supabase";
import { usePayment } from "@/contexts/PaymentContext";
import { getSalonOwnerPaymentDetails } from "@/lib/supabase/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  salonName: string;
  salonId: string;
  salonOwnerId: string;
  price?: number;
  availabilityFrom?: string | null;
  availabilityTo?: string | null;
}

export default function BookingModal({ 
  isOpen, 
  onClose, 
  salonName, 
  salonId,
  salonOwnerId,
  price,
  availabilityFrom,
  availabilityTo
}: BookingModalProps) {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentReady, setPaymentReady] = useState<boolean | null>(null);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const { toast } = useToast();
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const { initiatePayment, isProcessing } = usePayment();

  useEffect(() => {
    // Log Supabase configuration
    const config = getSupabaseConfig();
    console.log("Supabase configuration status:", config.isConfigured);
  }, []);

  // Check if the salon owner has set up their payment details
  useEffect(() => {
    const checkPaymentSetup = async () => {
      if (salonId) {
        setIsCheckingPayment(true);
        try {
          const paymentDetails = await getSalonOwnerPaymentDetails(salonId);
          setPaymentReady(!!paymentDetails?.stripe_account_id && paymentDetails.stripe_account_status === 'active');
        } catch (err) {
          console.error("Error checking payment setup:", err);
          setPaymentReady(false);
        } finally {
          setIsCheckingPayment(false);
        }
      }
    };
    
    if (isOpen) {
      checkPaymentSetup();
    }
  }, [salonId, isOpen]);

  // Parse availability dates from strings to Date objects
  const fromDate = availabilityFrom ? parseISO(availabilityFrom) : undefined;
  const toDate = availabilityTo ? parseISO(availabilityTo) : undefined;
  
  // If current selected date is outside the new availability range, reset it
  useEffect(() => {
    if (date && fromDate && date < fromDate) {
      setDate(undefined);
    }
    if (date && toDate && date > toDate) {
      setDate(undefined);
    }
  }, [date, fromDate, toDate]);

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
    
    // Check if payment is ready
    if (paymentReady === false) {
      toast({
        title: "Payment Not Available",
        description: "This salon owner has not set up their payment account yet",
        variant: "destructive",
      });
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
      
      console.log("Preparing booking data:", {
        salonId,
        date,
        amount,
        bookingReference,
        salonName,
        salonOwnerId
      });
      
      // Check if user is a hairdresser
      if (profile?.role === "hairdresser") {
        // Close modal before payment to avoid UI confusion
        onClose();
        
        // Store booking details in session storage for access after successful payment
        // Include user information as backup in case profile retrieval fails later
        sessionStorage.setItem('pendingBooking', JSON.stringify({
          salonId,
          salonOwnerId,
          date: date.toISOString(),
          amount,
          bookingReference,
          salonName,
          // Store essential user info as backup
          userEmail: session.user.email,
          userName: profile?.full_name
        }));
        
        // Proceed to payment, requiring the salon ID and owner ID for direct charging
        await initiatePayment(amount, description, salonId, salonOwnerId);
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
          
          {/* Payment setup warning */}
          {paymentReady === false && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This salon owner hasn't completed their payment setup yet. You cannot book at this time.
              </AlertDescription>
            </Alert>
          )}
          
          {(!fromDate && !toDate) ? (
            <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mb-4 text-amber-800 text-sm">
              <p>This salon has not specified availability dates.</p>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4 text-blue-800 text-sm">
              <p>
                <strong>Available:</strong> {fromDate ? format(fromDate, "MMM dd, yyyy") : "Open start date"}
                {toDate ? ` to ${format(toDate, "MMM dd, yyyy")}` : " onwards"}
              </p>
            </div>
          )}
          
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
                  const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));
                  
                  // Disable dates outside availability range if specified
                  const isBeforeAvailability = fromDate ? date < fromDate : false;
                  const isAfterAvailability = toDate ? date > toDate : false;
                  
                  return isPast || isBeforeAvailability || isAfterAvailability;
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
            disabled={isSubmitting || isProcessing || isCheckingPayment}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleBooking}
            disabled={!date || isSubmitting || isProcessing || paymentReady === false || isCheckingPayment}
            className="min-w-[120px]"
          >
            {isSubmitting || isProcessing || isCheckingPayment 
              ? "Processing..." 
              : "Confirm & Pay"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
