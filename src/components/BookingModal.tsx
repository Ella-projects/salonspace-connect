
import { useState, useEffect } from "react";
import { X, Calendar, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO, differenceInDays, addDays, max, startOfToday, eachDayOfInterval, isSameDay } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getSupabaseConfig, getFullDays } from "@/lib/supabase";
import { usePayment } from "@/contexts/PaymentContext";
import { cancellationPolicy } from "@/lib/cancellationPolicy";
import { DateRangePicker } from "@/components/DateRangePicker";
import { DateRange } from "react-day-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [bookingMode, setBookingMode] = useState<"single" | "range">("single");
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
  // Past days can't be picked, even if the salon's window opened earlier
  const earliestDate = fromDate ? max([fromDate, startOfToday()]) : startOfToday();
  
  // Days with no chair left, so they can't be picked
  const [fullDays, setFullDays] = useState<Date[]>([]);
  useEffect(() => {
    if (!isOpen) return;
    const to = toDate ?? addDays(earliestDate, 365);
    let stale = false;
    getFullDays(salonId, format(earliestDate, "yyyy-MM-dd"), format(to, "yyyy-MM-dd")).then((days) => {
      if (!stale) setFullDays(days.map((day) => parseISO(day)));
    });
    return () => {
      stale = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, salonId, availabilityFrom, availabilityTo]);

  // A range can't run across a full day, even though its ends are free
  const rangeHitsFullDay =
    !!dateRange?.from && !!dateRange?.to &&
    eachDayOfInterval({ start: dateRange.from, end: dateRange.to }).some((day) =>
      fullDays.some((full) => isSameDay(full, day))
    );

  // Reset selections when changing booking mode
  useEffect(() => {
    if (bookingMode === "single") {
      setDateRange(undefined);
    } else {
      setDate(undefined);
    }
  }, [bookingMode]);
  
  // If current selected date is outside the new availability range, reset it
  useEffect(() => {
    if (date && fromDate && date < fromDate) {
      setDate(undefined);
    }
    if (date && toDate && date > toDate) {
      setDate(undefined);
    }
    
    if (dateRange) {
      if (fromDate && dateRange.from && dateRange.from < fromDate) {
        setDateRange(undefined);
      }
      if (toDate && dateRange.to && dateRange.to > toDate) {
        setDateRange(undefined);
      }
    }
  }, [date, dateRange, fromDate, toDate]);

  // Calculate number of days for date range booking
  const getNumberOfDays = () => {
    if (!dateRange || !dateRange.from || !dateRange.to) return 1;
    return differenceInDays(dateRange.to, dateRange.from) + 1;
  };

  // Calculate the application fee (10% of the base price)
  const getApplicationFee = () => {
    const basePrice = isRangeBooking() 
      ? (price || 0) * getNumberOfDays() 
      : (price || 0);
    return Math.round(basePrice * 0.1);
  };

  // Calculate the total amount (base price + application fee)
  const getTotalAmount = () => {
    const basePrice = isRangeBooking() 
      ? (price || 0) * getNumberOfDays() 
      : (price || 0);
    return basePrice + getApplicationFee();
  };

  // Helper to check if we're making a range booking
  const isRangeBooking = () => {
    return bookingMode === "range" && dateRange && dateRange.from && dateRange.to;
  };

  // Helper to check if booking can proceed
  const canProceedWithBooking = () => {
    if (bookingMode === "single") {
      return !!date;
    } else {
      return dateRange && dateRange.from && dateRange.to && !rangeHitsFullDay;
    }
  };

  // Get display text for selected date(s)
  const getSelectedDateText = () => {
    if (bookingMode === "single" && date) {
      return format(date, "EEEE, MMMM do, yyyy");
    } else if (isRangeBooking()) {
      return `${format(dateRange!.from!, "MMMM do")} to ${format(dateRange!.to!, "MMMM do, yyyy")}`;
    }
    return null;
  };

  const handleBooking = async () => {
    if (!canProceedWithBooking()) {
      toast({
        title: "Please select date(s)",
        description: `You need to select ${bookingMode === "single" ? "a date" : "a date range"} for your booking`,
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
      // Use the provided price or default to 3500 cents (£35.00)
      const baseAmount = price ?? 3500;
      const totalAmount = isRangeBooking() ? baseAmount * getNumberOfDays() : baseAmount;
      
      // Format date info for the description
      let formattedDateInfo = "";
      if (bookingMode === "single" && date) {
        formattedDateInfo = format(date, "MMM dd, yyyy");
      } else if (isRangeBooking()) {
        formattedDateInfo = `${format(dateRange!.from!, "MMM dd")} - ${format(dateRange!.to!, "MMM dd, yyyy")}`;
      }
      
      const description = `Salon Space: ${salonName} - ${formattedDateInfo}`;
      
      console.log("=== BOOKING FLOW START ===");
      console.log("Booking data:", {
        salonId,
        salonName,
        salonOwnerId,
        mode: bookingMode,
        singleDate: date?.toISOString(),
        rangeFrom: dateRange?.from?.toISOString(),
        rangeTo: dateRange?.to?.toISOString(),
        amount: totalAmount,
        baseAmount,
        daysCount: isRangeBooking() ? getNumberOfDays() : 1,
        userRole: profile?.role
      });
      
      // Check if user is a hairdresser
      if (profile?.role === "hairdresser") {
        // Close modal before payment to avoid UI confusion
        onClose();
        
        // Calendar days, so the time zone cannot shift them
        const from = bookingMode === "single" ? date! : dateRange!.from!;
        const to = bookingMode === "single" ? date! : dateRange!.to!;
        const dateRangeInfo = {
          from: format(from, "yyyy-MM-dd"),
          to: format(to, "yyyy-MM-dd")
        };
        
        // Proceed to payment, requiring the salon ID and owner ID for direct charging
        await initiatePayment(
          totalAmount, 
          description, 
          salonId, 
          salonOwnerId,
          dateRangeInfo
        );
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
          <DialogTitle className="text-xl">Book a space</DialogTitle>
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
              <p>This salon has not set availability dates</p>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4 text-blue-800 text-sm">
              <p>
                <strong>Available:</strong> {fromDate ? format(fromDate, "MMM dd, yyyy") : "Open start date"}
                {toDate ? ` to ${format(toDate, "MMM dd, yyyy")}` : " onwards"}
              </p>
            </div>
          )}
          
          <div className="mb-4 space-y-4">
            <Tabs
              value={bookingMode}
              onValueChange={(value) => setBookingMode(value as "single" | "range")}
              className="w-full"
            >
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="single">One day</TabsTrigger>
                <TabsTrigger value="range">Several days</TabsTrigger>
              </TabsList>
              
              <TabsContent value="single" className="pt-2">
                <p className="text-sm text-muted-foreground">Choose a day</p>
                <div className="border rounded-md p-3 flex justify-center mt-2">
                  <div className="w-full">
                    <DateRangePicker
                      mode="single"
                      dateRange={date ? { from: date } : undefined}
                      onDateRangeChange={(newRange) => {
                        if (newRange && newRange.from) {
                          setDate(newRange.from);
                        } else {
                          setDate(undefined);
                        }
                      }}
                      className="w-full"
                      minDate={earliestDate}
                      maxDate={toDate}
                      disabledDates={fullDays}
                    />
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="range" className="pt-2">
                <p className="text-sm text-muted-foreground">Choose the first and last day</p>
                <div className="border rounded-md p-3 flex justify-center mt-2">
                  <div className="w-full">
                    <DateRangePicker
                      mode="range"
                      dateRange={dateRange}
                      onDateRangeChange={setDateRange}
                      className="w-full"
                      minDate={earliestDate}
                      maxDate={toDate}
                      disabledDates={fullDays}
                    />
                    {rangeHitsFullDay && (
                      <p className="mt-2 text-sm text-destructive">
                        One of those days is full. Pick dates that don't include it.
                      </p>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
          {getSelectedDateText() && (
            <div className="bg-accent/10 p-3 rounded-md flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-accent" />
              <span>Your booking: <strong>{getSelectedDateText()}</strong></span>
            </div>
          )}

          {!session && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 text-sm">
              <p className="font-medium">You'll need to sign in</p>
              <p className="mt-1">Please log in or sign up to confirm your booking.</p>
            </div>
          )}

          {session && canProceedWithBooking() && price && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md text-green-800 text-sm">
              <div className="space-y-2">
                {isRangeBooking() && (
                  <div className="flex justify-between items-center">
                    <p className="font-medium">Days booked</p>
                    <p>{getNumberOfDays()} day{getNumberOfDays() > 1 ? 's' : ''}</p>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <p className="font-medium">Salon fee</p>
                  <p>
                    {isRangeBooking() ? (
                      <>£{(price / 100).toFixed(2)} × {getNumberOfDays()} = £{((price * getNumberOfDays()) / 100).toFixed(2)}</>
                    ) : (
                      <>£{(price / 100).toFixed(2)}</>
                    )}
                  </p>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <p>Service fee</p>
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
                  <p>£{(getApplicationFee() / 100).toFixed(2)}</p>
                </div>
                <div className="border-t border-green-200 pt-2 mt-2 flex justify-between items-center font-bold">
                  <p>Total</p>
                  <p>£{(getTotalAmount() / 100).toFixed(2)}</p>
                </div>
                <p className="text-xs mt-1">You'll be directed to secure checkout after confirming.</p>
                <p className="text-xs mt-2">{cancellationPolicy}</p>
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
            disabled={!canProceedWithBooking() || isSubmitting || isProcessing}
            className="min-w-[120px]"
          >
            {isSubmitting || isProcessing 
              ? "Processing..." 
              : "Continue to payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
