
import { useState, useEffect } from "react";
import { X, Calendar, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getSupabaseConfig } from "@/lib/supabase";
import { usePayment } from "@/contexts/PaymentContext";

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
  const { toast } = useToast();
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const { initiatePayment, isProcessing } = usePayment();

  useEffect(() => {
    // Log Supabase configuration
    const config = getSupabaseConfig();
    console.log("Supabase configuration status:", config.isConfigured);
  }, []);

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

  // Calculate the application fee (10% of the base price)
  const getApplicationFee = () => {
    if (!price) return 0;
    return Math.round(price * 0.1);
  };

  // Calculate the total amount (base price + application fee)
  const getTotalAmount = () => {
    if (!price) return 0;
    return price + getApplicationFee();
  };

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
      
      console.log("=== BOOKING FLOW START ===");
      console.log("Booking data:", {
        salonId,
        salonName,
        salonOwnerId,
        date: date.toISOString(),
        amount,
        bookingReference,
        userRole: profile?.role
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
        
        console.log("Stored pendingBooking in sessionStorage");
        console.log("Initiating payment flow with payment context...");
        
        // Proceed to payment, requiring the salon ID and owner ID for direct charging
        await initiatePayment(amount, description, salonId, salonOwnerId);
      } else {
        console.log("User role error - not a hairdresser:", profile?.role);
        toast({
          title: "Role Error",
          description: "Only hairdressers can book salon spaces.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }
    } catch (error) {
      console.error("BookingModal error:", error);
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
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <p className="font-medium">Salon Fee:</p>
                  <p>${(price / 100).toFixed(2)}</p>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <p>Service Fee:</p>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="ml-1 cursor-help">
                            <Info className="h-3.5 w-3.5 text-muted-foreground" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>A 10% service fee covers platform maintenance and payment processing.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <p>${(getApplicationFee() / 100).toFixed(2)}</p>
                </div>
                <div className="border-t border-green-200 pt-2 mt-2 flex justify-between items-center font-bold">
                  <p>Total:</p>
                  <p>${(getTotalAmount() / 100).toFixed(2)}</p>
                </div>
                <p className="text-xs mt-1">You'll be directed to secure checkout after confirming.</p>
              </div>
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
            {isSubmitting || isProcessing 
              ? "Processing..." 
              : "Confirm & Pay"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
