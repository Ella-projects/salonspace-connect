
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Check, Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { usePayment } from '@/contexts/PaymentContext';
import { createBooking } from '@/lib/supabase';
import { format, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface PendingBooking {
  salonId: string;
  salonOwnerId: string;
  date: string | null;
  dateRangeFrom: string | null;
  dateRangeTo: string | null;
  bookingMode: 'single' | 'range';
  amount: number;
  daysCount: number;
  bookingReference: string;
  salonName: string;
  userEmail?: string;
  userName?: string;
}

export default function PaymentSuccess() {
  const [isProcessing, setIsProcessing] = useState(true);
  const [booking, setBooking] = useState<PendingBooking | null>(null);
  const [bookingCreated, setBookingCreated] = useState(false);
  const { session } = useAuth();
  const { clearPaymentState } = usePayment();
  const { toast } = useToast();

  useEffect(() => {
    // Clear payment processing state
    clearPaymentState();
    
    // Try to get booking info from sessionStorage
    const pendingBookingData = sessionStorage.getItem('pendingBooking');
    console.log('Retrieved pendingBooking from sessionStorage:', pendingBookingData ? 'data found' : 'no data');
    
    if (pendingBookingData) {
      try {
        const parsedBooking = JSON.parse(pendingBookingData) as PendingBooking;
        setBooking(parsedBooking);
        
        // Process booking creation in Supabase
        const createBookingRecord = async () => {
          if (!session) {
            console.error('No active session found for creating booking record');
            setIsProcessing(false);
            return;
          }
          
          try {
            console.log('Creating booking record with data:', {
              salonId: parsedBooking.salonId,
              mode: parsedBooking.bookingMode,
              date: parsedBooking.date,
              dateRangeFrom: parsedBooking.dateRangeFrom,
              dateRangeTo: parsedBooking.dateRangeTo,
              amount: parsedBooking.amount,
              reference: parsedBooking.bookingReference
            });
            
            let bookingDate;
            let bookingDateTo = null;
            
            if (parsedBooking.bookingMode === 'single' && parsedBooking.date) {
              bookingDate = parseISO(parsedBooking.date);
            } else if (parsedBooking.dateRangeFrom && parsedBooking.dateRangeTo) {
              bookingDate = parseISO(parsedBooking.dateRangeFrom);
              bookingDateTo = parseISO(parsedBooking.dateRangeTo);
              console.log("Creating range booking with dates:", 
                format(bookingDate, 'yyyy-MM-dd'),
                format(bookingDateTo, 'yyyy-MM-dd')
              );
            } else {
              throw new Error('Invalid booking date information');
            }
            
            const result = await createBooking(
              parsedBooking.salonId,
              bookingDate,
              bookingDateTo,
              null, // No specific time for now
              parsedBooking.amount,
              parsedBooking.bookingReference
            );
            
            if (result.success) {
              console.log('Successfully created booking record:', result.booking);
              setBookingCreated(true);
              toast({
                title: 'Booking Confirmed',
                description: 'Your salon space booking has been confirmed.',
              });
              
              // Clear the pending booking data
              sessionStorage.removeItem('pendingBooking');
            } else {
              console.error('Error creating booking record:', result.error);
              toast({
                title: 'Booking Issue',
                description: 'Your payment was successful, but we had trouble creating your booking record. Please contact support.',
                variant: 'destructive'
              });
            }
          } catch (error) {
            console.error('Error saving booking:', error);
            toast({
              title: 'Booking Error',
              description: 'Your payment was successful, but we encountered an issue finalizing your booking.',
              variant: 'destructive'
            });
          } finally {
            setIsProcessing(false);
          }
        };
        
        createBookingRecord();
      } catch (error) {
        console.error('Error parsing pending booking data:', error);
        setIsProcessing(false);
      }
    } else {
      console.log('No pending booking data found');
      setIsProcessing(false);
    }
  }, [session, clearPaymentState, toast]);

  const getFormattedDateDisplay = () => {
    if (!booking) return '';
    
    if (booking.bookingMode === 'single' && booking.date) {
      const bookingDate = parseISO(booking.date);
      return format(bookingDate, 'EEEE, MMMM do, yyyy');
    } else if (booking.dateRangeFrom && booking.dateRangeTo) {
      const fromDate = parseISO(booking.dateRangeFrom);
      const toDate = parseISO(booking.dateRangeTo);
      return `${format(fromDate, 'MMMM do')} to ${format(toDate, 'MMMM do, yyyy')}`;
    }
    
    return '';
  };
  
  const getFormattedAmount = (amount: number) => {
    return `£${(amount / 100).toFixed(2)}`;
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <Check className="h-6 w-6 text-green-600" />
          </div>
          <CardTitle>Payment Successful!</CardTitle>
          <CardDescription>
            Thank you for your booking. Your payment has been processed successfully.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {isProcessing ? (
            <div className="flex flex-col items-center py-6">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-muted border-t-primary"></div>
              <p className="mt-4 text-sm text-muted-foreground">Processing your booking...</p>
            </div>
          ) : booking ? (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <h3 className="font-medium">{booking.salonName}</h3>
                <div className="mt-2 flex items-center text-sm">
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>{getFormattedDateDisplay()}</span>
                </div>
                
                {booking.bookingMode === 'range' && (
                  <div className="mt-1 text-sm">
                    <span className="text-muted-foreground">
                      Total: {booking.daysCount} day{booking.daysCount > 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Booking Reference:</span>
                  <span className="text-sm font-medium">{booking.bookingReference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Amount Paid:</span>
                  <span className="text-sm font-medium">{getFormattedAmount(booking.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Status:</span>
                  <span className="text-sm font-medium text-green-600">
                    {bookingCreated ? 'Confirmed' : 'Payment received'}
                  </span>
                </div>
              </div>
              
              {!bookingCreated && (
                <div className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
                  <p>
                    Your payment has been processed, but we're having trouble 
                    finalizing your booking. Please contact support if this issue persists.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-md bg-amber-50 p-4 text-sm text-amber-800">
              <p>
                We couldn't find your booking details. If you've completed a payment,
                please contact our support team for assistance.
              </p>
            </div>
          )}
        </CardContent>
        
        <CardFooter>
          <div className="w-full space-y-2">
            <Button asChild className="w-full">
              <Link to="/hairdresser-dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Return to Dashboard
              </Link>
            </Button>
            <div className="text-center text-xs text-muted-foreground">
              A confirmation email will be sent to your registered email address.
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
