
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";
import { createBooking, getSalonOwnerDetails, getSalonOwnerPaymentDetails } from "@/lib/supabase";

interface PendingBooking {
  salonId: string;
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
  const [emailSent, setEmailSent] = useState(false);
  const [bookingCreated, setBookingCreated] = useState(false);
  const [paymentProcessed, setPaymentProcessed] = useState(false);
  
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
        if (!pendingBookingJson) return;
        
        const pendingBooking: PendingBooking = JSON.parse(pendingBookingJson);
        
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
          
          // After booking is created, process payment to salon owner
          await processPaymentToSalonOwner(pendingBooking);
          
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
  }, [profile, loading, toast, bookingCreated]);

  // Process payment to salon owner
  const processPaymentToSalonOwner = async (pendingBooking: PendingBooking) => {
    try {
      // Check if the salon owner has payment details set up
      const paymentDetails = await getSalonOwnerPaymentDetails(pendingBooking.salonId);
      
      if (!paymentDetails) {
        console.log("Salon owner has not set up payment details yet");
        return;
      }
      
      // In a real implementation, this would call Stripe to transfer funds
      // For now, we'll just simulate a successful payment
      console.log("Processing payment to salon owner:", {
        salonId: pendingBooking.salonId,
        amount: pendingBooking.amount,
        accountName: paymentDetails.account_name,
        bankName: paymentDetails.bank_name,
      });
      
      // Call Edge Function to process the payment (in a real implementation)
      const { error } = await supabase.functions.invoke("process-salon-payment", {
        body: {
          salonId: pendingBooking.salonId,
          amount: pendingBooking.amount,
          bookingReference: pendingBooking.bookingReference,
        },
      });
      
      if (error) {
        console.error("Error processing payment to salon owner:", error);
        return;
      }
      
      setPaymentProcessed(true);
      console.log("Payment to salon owner processed successfully");
      
    } catch (err) {
      console.error("Error processing payment to salon owner:", err);
    }
  };

  useEffect(() => {
    // Show success toast when the page loads
    toast({
      title: "Payment Successful",
      description: "Your payment has been processed successfully.",
      variant: "default",
    });
    
    // Send confirmation email if we have user info
    const sendConfirmationEmail = async () => {
      if (profile && !emailSent) {
        try {
          // Get payment amount and description from session storage
          const paymentInfo = JSON.parse(sessionStorage.getItem('lastPayment') || '{"amount": 0, "description": "Salon booking"}');
          const paymentDate = paymentInfo.createdAt || new Date().toISOString();
          
          // Get pending booking data to extract salon ID
          const pendingBookingJson = sessionStorage.getItem('pendingBooking');
          if (!pendingBookingJson) {
            console.error("No pending booking data found");
            return;
          }
          
          const pendingBooking: PendingBooking = JSON.parse(pendingBookingJson);
          
          // Get salon owner details - this is the updated part
          const salonOwnerDetails = await getSalonOwnerDetails(pendingBooking.salonId);
          
          console.log('Sending confirmation email with data:', {
            email: profile.email,
            name: profile.full_name,
            amount: paymentInfo.amount,
            description: paymentInfo.description,
            paymentDate,
            salonOwnerEmail: salonOwnerDetails?.email || 'No email found',
            salonOwnerName: salonOwnerDetails?.full_name || 'Salon Owner',
            salonName: pendingBooking.salonName
          });

          const { error } = await supabase.functions.invoke("send-payment-confirmation", {
            body: {
              email: profile.email,
              name: profile.full_name,
              amount: paymentInfo.amount,
              description: paymentInfo.description,
              paymentId,
              paymentDate,
              salonOwnerEmail: salonOwnerDetails?.email,
              salonOwnerName: salonOwnerDetails?.full_name,
              salonName: pendingBooking.salonName
            },
          });

          if (error) {
            console.error("Failed to send confirmation email:", error);
            toast({
              title: "Email Notification Failed",
              description: "We couldn't send you an email confirmation, but your payment was successful.",
              variant: "destructive",
            });
          } else {
            setEmailSent(true);
            console.log("Confirmation emails sent successfully");
          }
        } catch (err) {
          console.error("Error sending confirmation email:", err);
        }
      }
    };

    sendConfirmationEmail();
  }, [profile, emailSent, paymentId, toast]);
  
  // Separate useEffect for redirection to ensure it doesn't depend on the email sending process
  useEffect(() => {
    if (!loading) {
      const redirectTimer = setTimeout(() => {
        handleRedirect();
      }, 5000); // 5 second delay to allow the user to see the success message
      
      return () => clearTimeout(redirectTimer);
    }
  }, [loading]);

  const handleRedirect = () => {
    console.log("Redirecting user with role:", profile?.role);
    
    if (profile?.role === 'salon_owner') {
      navigate('/salon-owner');
    } else if (profile?.role === 'hairdresser') {
      navigate('/hairdresser');
    } else {
      // If role can't be determined, redirect to home page instead of the non-existent dashboard
      navigate('/');
    }
  };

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
          <p className="text-center mb-4">
            {emailSent 
              ? "Confirmation emails have been sent to you and the salon owner."
              : "We're preparing your confirmation emails..."}
          </p>
          <p className="text-center text-sm text-muted-foreground">
            You will be automatically redirected to your dashboard in a few seconds.
          </p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={handleRedirect}>
            Return to Dashboard Now
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
