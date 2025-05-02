import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Loader2, AlertTriangle } from 'lucide-react';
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
  // Add user fields for backup
  userEmail?: string;
  userName?: string;
}

interface ProcessingStep {
  id: string;
  label: string;
  completed: boolean;
  inProgress: boolean;
  error?: string | null;
}

const MAX_PROFILE_RETRY = 5;
const PROFILE_RETRY_DELAY = 800; // milliseconds

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading: authLoading, session } = useAuth();
  const { toast } = useToast();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([
    { id: 'payment', label: 'Payment processing', completed: false, inProgress: true },
    { id: 'booking', label: 'Creating booking', completed: false, inProgress: false },
    { id: 'notification', label: 'Sending confirmation', completed: false, inProgress: false }
  ]);
  const [overallProgress, setOverallProgress] = useState(0);
  const [profileRetryCount, setProfileRetryCount] = useState(0);
  const [loadingTimeout, setLoadingTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);
  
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
    
    // Set timeout to prevent indefinite loading
    const timeout = setTimeout(() => {
      if (authLoading) {
        console.log("Auth loading timeout reached - proceeding with fallback");
        processBookingCreationWithFallback();
      }
    }, 8000); // 8 second timeout for auth loading
    
    setLoadingTimeout(timeout);
    
    return () => {
      if (loadingTimeout) clearTimeout(loadingTimeout);
    };
  }, []);

  // Update auth state and process booking in the background
  useEffect(() => {
    // Clear timeout if auth loading completes
    if (!authLoading && loadingTimeout) {
      clearTimeout(loadingTimeout);
      setLoadingTimeout(null);
    }
    
    if (!authLoading) {
      // Start a timer for automatic redirection
      const redirectTimer = setTimeout(() => {
        setIsRedirecting(true);
        handleRedirect();
      }, 5000);
      
      // Process booking creation in background
      processBookingCreation();
      
      return () => clearTimeout(redirectTimer);
    }
  }, [authLoading, profile]);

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

  // Fallback processing when auth loading fails or times out
  const processBookingCreationWithFallback = () => {
    try {
      // Check for pending booking data in session storage
      const pendingBookingJson = sessionStorage.getItem('pendingBooking');
      if (!pendingBookingJson) {
        console.log('No pending booking data found in session storage');
        updateStep('booking', true, "No booking data found");
        updateStep('notification', true, "Skipped");
        return;
      }
      
      const pendingBooking: PendingBooking = JSON.parse(pendingBookingJson);
      console.log('Processing booking with fallback data:', pendingBooking);
      
      // Extract user info from session if available
      const userEmail = session?.user?.email || pendingBooking.userEmail;
      const userName = pendingBooking.userName || "Valued Customer";
      
      if (!userEmail) {
        console.warn("No user email found for confirmation, proceeding with booking only");
      }
      
      // Create the booking in the database
      processBookingWithData(pendingBooking, userEmail, userName);
    } catch (err) {
      console.error("Error in fallback booking creation:", err);
      updateStep('booking', true, "Booking may be delayed");
      updateStep('notification', true, "Email may be delayed");
    }
  };
  
  const processBookingWithData = async (
    pendingBooking: PendingBooking,
    userEmail?: string,
    userName?: string
  ) => {
    // Mark booking step as in progress
    updateStep('booking', false);
    
    try {
      // Check if this is a direct payment to a salon owner with connected Stripe account
      const isDirectPayment = pendingBooking.salonId && pendingBooking.salonOwnerId;
      
      // Create the booking in the database - this operation now runs in the background
      // For direct payments, we mark the salon_owner_paid=true immediately since 
      // the money goes directly to their account
      const { success, booking, error } = await createBooking(
        pendingBooking.salonId,
        new Date(pendingBooking.date),
        null, // No specific time for now
        pendingBooking.amount,
        pendingBooking.bookingReference
      );
      
      if (success && booking) {
        // If this was a direct payment to the salon owner via Stripe Connect,
        // update the booking to reflect that the salon owner has been paid
        if (isDirectPayment) {
          try {
            // Mark the booking as paid to salon owner
            const { error: updateError } = await supabase
              .from('bookings')
              .update({ 
                salon_owner_paid: true,
                salon_owner_payment_date: new Date().toISOString(),
                payment_transfer_status: 'completed',
                updated_at: new Date().toISOString()
              })
              .eq('id', booking.id);
            
            if (updateError) {
              console.error('Error updating booking payment status:', updateError);
            } else {
              console.log('Successfully marked booking as paid to salon owner');
            }
          } catch (err) {
            console.error('Error updating booking payment status:', err);
          }
        }
        
        // Mark booking step as completed
        updateStep('booking', true);
        
        // Start notification step
        updateStep('notification', false);
        
        // Only attempt to send email if we have an email address
        if (userEmail) {
          // Send payment confirmation email (background task)
          sendPaymentConfirmation(pendingBooking, userEmail, userName)
            .then(() => {
              updateStep('notification', true);
              // Clear the pending booking data
              sessionStorage.removeItem('pendingBooking');
            })
            .catch(err => {
              console.error("Error sending confirmation:", err);
              updateStep('notification', true, "Email may be delayed");
            });
        } else {
          console.warn("Skipping email confirmation - no email available");
          updateStep('notification', true, "No email available");
        }
          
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
      console.error("Error processing booking:", err);
      updateStep('booking', true, "Booking may be delayed");
    }
  };

  const processBookingCreation = async () => {
    // If profile is available, proceed with booking creation
    if (profile) {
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
        console.log('Processing booking with profile data:', { profile, pendingBooking });
        
        // Process with full profile data
        processBookingWithData(pendingBooking, profile.email, profile.full_name);
      } catch (err) {
        console.error("Error in profile-based booking creation:", err);
        // Fall back to session-based approach
        processBookingCreationWithFallback();
      }
      return;
    }
    
    // If profile not available but we're still under retry limit
    if (profileRetryCount < MAX_PROFILE_RETRY) {
      console.log(`Profile not available yet, retrying (${profileRetryCount + 1}/${MAX_PROFILE_RETRY})`);
      setProfileRetryCount(prev => prev + 1);
      // Retry with exponential backoff
      setTimeout(() => processBookingCreation(), PROFILE_RETRY_DELAY * (profileRetryCount + 1));
      return;
    }
    
    // If we've exceeded retries, use fallback mechanism
    console.warn(`Max profile retries (${MAX_PROFILE_RETRY}) reached, using fallback mechanism`);
    processBookingCreationWithFallback();
  };

  // Send payment confirmation in a background task
  const sendPaymentConfirmation = async (
    booking: PendingBooking, 
    email: string,
    name: string = 'Valued Customer'
  ) => {
    try {      
      // Get payment date
      const paymentDate = new Date().toISOString();
      
      const { data, error } = await supabase.functions.invoke("send-payment-confirmation", {
        body: {
          email: email,
          name: name,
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
    
    // If profile is not available, redirect to home
    if (!profile?.role) {
      console.log("No user role found, redirecting to home");
      navigate('/');
      return;
    }
    
    // Role-specific redirection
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

  // Show loading state but with a better timeout mechanism
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <Loader2 className="h-16 w-16 text-accent animate-spin" />
            </div>
            <CardTitle className="text-center text-2xl">Preparing Dashboard</CardTitle>
            <CardDescription className="text-center">
              Your payment was successful and we're setting things up...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={25} className="h-2 mb-4" />
            <p className="text-center text-sm text-muted-foreground">
              Your booking is being processed in the background.
            </p>
          </CardContent>
        </Card>
      </div>
    );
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
              <AlertTriangle className="h-4 w-4 text-amber-500 mr-2" />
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
            {isRedirecting ? "Redirecting..." : "Continue to Dashboard"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
