
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";
import { createBooking, getSalonOwnerDetails } from "@/lib/supabase";

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading } = useAuth();
  const { toast } = useToast();
  const [processingBooking, setProcessingBooking] = useState(true);
  const [bookingCreated, setBookingCreated] = useState(false);
  
  // Parse URL query parameters
  const queryParams = new URLSearchParams(location.search);
  const paymentId = queryParams.get('payment_intent') || 'unknown';

  useEffect(() => {
    // Show success toast when the page loads
    toast({
      title: "Payment Successful",
      description: "Your payment has been processed successfully.",
      variant: "default",
    });
  }, [toast]);

  // Create booking after successful payment
  useEffect(() => {
    const createBookingAfterPayment = async () => {
      if (!profile || loading) return;
      
      try {
        console.log("Starting booking creation process");
        // Check for pending booking data in session storage
        const pendingBookingJson = sessionStorage.getItem('pendingBooking');
        if (!pendingBookingJson) {
          console.log('No pending booking data found in session storage');
          setProcessingBooking(false);
          return;
        }
        
        const pendingBooking = JSON.parse(pendingBookingJson);
        console.log('Creating booking with data:', pendingBooking);
        
        // Create the booking in the database
        const { success, booking, error } = await createBooking(
          pendingBooking.salonId,
          new Date(pendingBooking.date),
          null, // No specific time for now
          pendingBooking.amount,
          pendingBooking.bookingReference
        );
        
        if (success && booking) {
          setBookingCreated(true);
          
          toast({
            title: "Booking Confirmed",
            description: "Your booking has been successfully created and a conversation with the salon owner has been initialized.",
          });
          
          // Send confirmation email
          await sendConfirmationEmail(pendingBooking, paymentId);
          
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
        toast({
          title: "Booking Error",
          description: "An error occurred while finalizing your booking. Please contact support.",
          variant: "destructive",
        });
      } finally {
        setProcessingBooking(false);
      }
    };
    
    if (profile && !loading && !bookingCreated) {
      createBookingAfterPayment();
    }
  }, [profile, loading, paymentId, toast, bookingCreated]);

  const sendConfirmationEmail = async (pendingBooking, paymentId) => {
    try {
      // Get payment amount and description from session storage
      const lastPaymentJson = sessionStorage.getItem('lastPayment');
      if (!lastPaymentJson) {
        console.log("No payment info found in session storage");
        return;
      }
      
      const paymentInfo = JSON.parse(lastPaymentJson);
      const paymentDate = paymentInfo.createdAt || new Date().toISOString();
      
      // Get salon owner details
      const salonOwnerDetails = await getSalonOwnerDetails(pendingBooking.salonId);
      
      if (!salonOwnerDetails) {
        console.log("Failed to retrieve salon owner details");
        return;
      }
      
      const emailPayload = {
        email: profile.email,
        name: profile.full_name,
        amount: paymentInfo.amount,
        description: paymentInfo.description,
        paymentId,
        paymentDate,
        salonOwnerEmail: salonOwnerDetails.email || "unknown@example.com",
        salonOwnerName: salonOwnerDetails.full_name || "Salon Owner",
        salonName: pendingBooking.salonName || "Unknown Salon"
      };
      
      console.log('Sending confirmation email with payload:', emailPayload);

      try {
        const { data, error } = await supabase.functions.invoke("send-payment-confirmation", {
          body: emailPayload,
        });
        
        if (error) {
          console.error("Failed to send confirmation email:", error);
        } else {
          console.log("Confirmation emails sent successfully");
        }
      } catch (err) {
        console.error("Error calling send-payment-confirmation function:", err);
      }
    } catch (err) {
      console.error("Error in confirmation email process:", err);
    }
  };
  
  const handleRedirect = () => {
    if (profile?.role === 'salon_owner') {
      navigate('/salon-owner');
    } else if (profile?.role === 'hairdresser') {
      navigate('/hairdresser');
    } else {
      navigate('/');
    }
  };

  // After 5 seconds, redirect to dashboard
  useEffect(() => {
    if (!loading && !processingBooking) {
      const redirectTimer = setTimeout(() => {
        handleRedirect();
      }, 5000);
      
      return () => clearTimeout(redirectTimer);
    }
  }, [loading, processingBooking]);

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
          {processingBooking ? (
            <div className="flex flex-col items-center space-y-4">
              <div className="h-2 w-full bg-muted overflow-hidden rounded-full">
                <div className="h-full bg-primary animate-pulse" style={{ width: '70%' }}></div>
              </div>
              <p className="text-center">Finalizing your booking...</p>
            </div>
          ) : (
            <p className="text-center mb-4">
              {bookingCreated 
                ? "Your booking has been confirmed. Confirmation emails have been sent."
                : "Your payment was successful, but we couldn't complete the booking process. Please contact support."}
            </p>
          )}
          <p className="text-center text-sm text-muted-foreground mt-4">
            You will be automatically redirected to your dashboard in a few seconds.
          </p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={handleRedirect} disabled={processingBooking}>
            Return to Dashboard Now
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
