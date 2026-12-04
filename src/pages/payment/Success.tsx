
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Check, Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { usePayment } from '@/contexts/PaymentContext';
import { getHairdresserBookings } from '@/lib/supabase';
import { formatBookingDates } from '@/lib/bookingDates';

type ConfirmedBooking = Awaited<ReturnType<typeof getHairdresserBookings>>[number];

// This page only reads. The booking is created by the stripe-webhook function.
export default function PaymentSuccess() {
  const [isProcessing, setIsProcessing] = useState(true);
  const [booking, setBooking] = useState<ConfirmedBooking | null>(null);
  const [searchParams] = useSearchParams();
  const { session } = useAuth();
  const { clearPaymentState } = usePayment();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    clearPaymentState();
    if (!sessionId || !session) {
      setIsProcessing(false);
      return;
    }

    setIsProcessing(true);
    const reference = `BK-${sessionId.slice(-16)}`;
    let cancelled = false;

    // The webhook can arrive a few seconds after the redirect
    const waitForBooking = async () => {
      for (let attempt = 0; attempt < 10 && !cancelled; attempt++) {
        const found = (await getHairdresserBookings()).find(b => b.reference === reference);
        if (found) {
          if (!cancelled) setBooking(found);
          break;
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      if (!cancelled) setIsProcessing(false);
    };
    waitForBooking();

    return () => {
      cancelled = true;
    };
  }, [sessionId, session?.user.id]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <Check className="h-6 w-6 text-green-600" />
          </div>
          <CardTitle>{booking ? 'Booking Confirmed' : 'Checkout Complete'}</CardTitle>
          <CardDescription>Thank you for your booking.</CardDescription>
        </CardHeader>
        
        <CardContent>
          {isProcessing ? (
            <div className="flex flex-col items-center py-6">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-muted border-t-primary"></div>
              <p className="mt-4 text-sm text-muted-foreground">Confirming your booking...</p>
            </div>
          ) : booking ? (
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <Calendar className="mr-2 h-4 w-4" />
                <span>{formatBookingDates(booking, 'EEEE, MMMM do, yyyy')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Booking Reference:</span>
                <span className="font-medium">{booking.reference}</span>
              </div>
            </div>
          ) : (
            <div className="rounded-md bg-amber-50 p-4 text-sm text-amber-800">
              <p>
                We can't show your booking yet. Check your dashboard shortly. If the
                dates filled up while you were paying, your payment is refunded
                automatically. Otherwise, contact support if it doesn't appear.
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
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
