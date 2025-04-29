
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";
import { createBooking } from "@/lib/supabase";
import LoadingState from '@/components/shared/LoadingState';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface PendingBooking {
  salonId: string;
  salonOwnerId: string;
  date: string;
  amount: number;
  bookingReference: string;
  salonName?: string;
}

interface ProcessingStep {
  id: string;
  label: string;
  completed: boolean;
  inProgress: boolean;
  error?: string | null;
}

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([
    { id: 'payment', label: 'Payment processing', completed: false, inProgress: true },
    { id: 'booking', label: 'Creating booking', completed: false, inProgress: false },
    { id: 'notification', label: 'Sending confirmation', completed: false, inProgress: false }
  ]);
  const [overallProgress, setOverallProgress] = useState(0);
  
  // Parse URL query parameters
  const queryParams = new URLSearchParams(location.search);
  const paymentId = queryParams.get('payment_intent') || 'unknown';

  // Show success toast immediately
  useEffect(() => {
    // Mark payment as complete immediately since we're on the success page
    updateStep('payment', true);
    
    toast({
      title: "Payment Successful",
      description: "Your payment has been processed successfully.",
    });
  }, []);

  // Update auth state and process booking in the background
  useEffect(() => {
    if (authLoading) return;
    
    // Start a timer for automatic redirection
    const redirectTimer = setTimeout(() => {
      setIsRedirecting(true);
      handleRedirect();
    }, 5000);
    
    // Process booking creation in background
    processBookingCreation();
    
    return () => clearTimeout(redirectTimer);
  }, [authLoading]);

  // Function to update step status and overall progress
  const updateStep = (stepId: string, completed: boolean, error: string | null = null) => {
    setProcessingSteps(prev => prev.map(step => {
      // Update current step
      if (step.id === stepId) {
        return { ...step, completed, inProgress: !completed, error };
      }
      
      // Start next step if this one completed
      if (completed && prev.findIndex(s => s.id === stepId) + 1 === prev.findIndex(s => s.id === step.id)) {
        return { ...step, inProgress: true };
      }
      
      return step;
    }));
    
    // Calculate overall progress (each step is worth ~33%)
    const completedSteps = processingSteps.filter(step => step.completed).length + (completed ? 1 : 0);
    setOverallProgress(Math.min(Math.round((completedSteps / processingSteps.length) * 100), 100));
  };

  const processBookingCreation = async () => {
    if (!profile) {
      console.log('User profile not available yet, will retry');
      setTimeout(processBookingCreation, 500);
      return;
    }
    
    try {
      // Check for pending booking data in session storage
      const pendingBookingJson = sessionStorage.getItem('pendingBooking');
      if (!pendingBookingJson) {
        console.log('No pending booking data found in session storage');
        updateStep('booking', true);
        updateStep('notification', true);
        return;
      }
      
      const pendingBooking: PendingBooking = JSON.parse(pendingBookingJson);
      console.log('Processing booking with data:', pendingBooking);
      
      // Mark booking step as in progress
      updateStep('booking', false);
      
      // Create the booking in the database - this operation now runs in the background
      const { success, booking, error } = await createBooking(
        pendingBooking.salonId,
        new Date(pendingBooking.date),
        null, // No specific time for now
        pendingBooking.amount,
        pendingBooking.bookingReference
      );
      
      if (success && booking) {
        // Mark booking step as completed
        updateStep('booking', true);
        
        // Start notification step
        updateStep('notification', false);
        
        // Send payment confirmation email (background task)
        sendPaymentConfirmation(pendingBooking)
          .then(() => {
            updateStep('notification', true);
            // Clear the pending booking data
            sessionStorage.removeItem('pendingBooking');
          })
          .catch(err => {
            console.error("Error sending confirmation:", err);
            updateStep('notification', true, "Email may be delayed");
          });
          
        toast({
          title: "Booking Confirmed",
          description: "Your booking has been successfully created.",
        });
      } else {
        console.error("Failed to create booking:", error);
        updateStep('booking', true, "Booking may be delayed");
        
        toast({
          title: "Booking Processing",
          description: "Your payment was successful. Your booking confirmation may take a moment to process.",
        });
      }
    } catch (err) {
      console.error("Error in background booking creation:", err);
      updateStep('booking', true, "Booking may be delayed");
    }
  };

  // Send payment confirmation in a background task
  const sendPaymentConfirmation = async (booking: PendingBooking) => {
    try {
      if (!profile?.email) {
        console.error("No user email available for confirmation");
        return;
      }
      
      // Get payment date
      const paymentDate = new Date().toISOString();
      
      const { data, error } = await supabase.functions.invoke("send-payment-confirmation", {
        body: {
          email: profile.email,
          name: profile.full_name || 'Valued Customer',
          amount: booking.amount,
          description: `Booking at ${booking.salonName || 'Salon'}`,
          paymentId: paymentId,
          paymentDate: paymentDate,
          bookingReference: booking.bookingReference,
          salonName: booking.salonName
        },
      });
      
      if (error) {
        console.error("Error sending payment confirmation:", error);
        return;
      }
      
      console.log("Payment confirmation sent:", data);
    } catch (err) {
      console.error("Error in send confirmation:", err);
    }
  };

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
  if (authLoading) {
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
          {/* Progress indicator */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Processing</span>
              <span className="text-sm font-medium">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </div>
          
          {/* Processing steps */}
          <div className="space-y-3">
            {processingSteps.map(step => (
              <div key={step.id} className="flex items-center gap-3">
                {step.completed ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : step.inProgress ? (
                  <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
                )}
                <span className={`flex-1 ${step.completed ? 'text-green-700' : 'text-gray-700'}`}>
                  {step.label}
                </span>
                {step.error && (
                  <span className="text-amber-500 text-xs">({step.error})</span>
                )}
              </div>
            ))}
          </div>
          
          {/* Any errors will show in an alert */}
          {processingSteps.some(step => step.error) && (
            <Alert className="mt-4 bg-amber-50">
              <AlertDescription>
                Some processes may be delayed. Don't worry, your payment is confirmed and our team will ensure your booking is processed.
              </AlertDescription>
            </Alert>
          )}
          
          <p className="text-center mt-6">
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
