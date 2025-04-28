
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";
import { createBooking } from "@/lib/supabase";
import LoadingState from '@/components/shared/LoadingState';

interface PendingBooking {
  salonId: string;
  salonOwnerId: string;
  date: string;
  amount: number;
  bookingReference: string;
  salonName?: string;
}

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading } = useAuth();
  const { toast } = useToast();
  const [bookingCreated, setBookingCreated] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  
  // Parse URL query parameters
  const queryParams = new URLSearchParams(location.search);
  const paymentId = queryParams.get('payment_intent') || 'unknown';

  // Create booking after successful payment
  useEffect(() => {
    const createBookingAfterPayment = async () => {
      if (!profile || loading || bookingCreated) return;
      
      try {
        // Check for pending booking data in session storage
        const pendingBookingJson = sessionStorage.getItem('pendingBooking');
        if (!pendingBookingJson) {
          console.log('No pending booking data found in session storage');
          return;
        }
        
        const pendingBooking: PendingBooking = JSON.parse(pendingBookingJson);
        
        console.log('Creating booking with data:', pendingBooking);
        
        // Create the booking in the database - match the function signature in bookings.ts
        const { success, booking, error } = await createBooking(
          pendingBooking.salonId,
          profile.id,
          new Date(pendingBooking.date),
          null, // No specific time for now
          pendingBooking.amount,
          pendingBooking.bookingReference
        );
        
        if (success && booking) {
          setBookingCreated(true);
          
          toast({
            title: "Booking Confirmed",
            description: "Your booking has been successfully created.",
          });

          // Clear the pending booking data
          sessionStorage.removeItem('pendingBooking');
        } else {
          console.error("Failed to create booking:", error);
          toast({
            title: "Booking Error",
            description: "Your payment was successful, but we encountered an issue confirming your booking. Our team will contact you shortly.",
            variant: "destructive",
          });
        }
      } catch (err) {
        console.error("Error creating booking after payment:", err);
      }
    };
    
    createBookingAfterPayment();
  }, [profile, loading, toast, bookingCreated, paymentId]);
  
  // Show success toast and redirect after delay
  useEffect(() => {
    if (loading) return;
    
    // Show success toast when the page loads
    toast({
      title: "Payment Successful",
      description: "Your payment has been processed successfully.",
      variant: "default",
    });

    // Set a delay before redirecting
    const redirectTimer = setTimeout(() => {
      setIsRedirecting(true);
      handleRedirect();
    }, 3000); // 3 seconds delay
    
    return () => clearTimeout(redirectTimer);
  }, [loading]);

  const handleRedirect = () => {
    console.log("Redirecting user with role:", profile?.role);
    
    if (!profile?.role) {
      console.error("No user role found, redirecting to home");
      navigate('/');
      return;
    }
    
    switch (profile.role) {
      case 'salon_owner':
        navigate('/salon-owner');
        break;
      case 'hairdresser':
        navigate('/hairdresser');
        break;
      default:
        navigate('/');
        break;
    }
  };

  // Show loading state while profile is loading
  if (loading) {
    return <LoadingState message="Preparing your dashboard..." />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-center text-2xl">Payment Successful!</CardTitle>
          <CardDescription className="text-center">
            Thank you for your payment. Your transaction has been completed successfully.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center mb-4">
            {bookingCreated 
              ? "Your booking has been confirmed."
              : "Finalizing your booking..."}
          </p>
          <p className="text-center text-sm text-muted-foreground">
            {isRedirecting 
              ? "Redirecting to your dashboard..." 
              : "You will be automatically redirected to your dashboard in a few seconds."}
          </p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={handleRedirect} disabled={isRedirecting}>
            {isRedirecting ? "Redirecting..." : "Return to Dashboard Now"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
