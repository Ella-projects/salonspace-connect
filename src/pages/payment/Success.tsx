
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading } = useAuth();
  const { toast } = useToast();
  const [emailSent, setEmailSent] = useState(false);
  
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
    
    // Send confirmation email if we have user info
    const sendConfirmationEmail = async () => {
      if (profile && !emailSent) {
        try {
          // Get payment amount and description from session storage
          const paymentInfo = JSON.parse(sessionStorage.getItem('lastPayment') || '{"amount": 0, "description": "Salon booking"}');
          const paymentDate = paymentInfo.createdAt || new Date().toISOString();
          
          console.log('Sending confirmation email with data:', {
            email: profile.email,
            name: profile.full_name,
            amount: paymentInfo.amount,
            description: paymentInfo.description,
            paymentDate
          });

          const { error } = await supabase.functions.invoke("send-payment-confirmation", {
            body: {
              email: profile.email,
              name: profile.full_name,
              amount: paymentInfo.amount,
              description: paymentInfo.description,
              paymentId,
              paymentDate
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
            console.log("Confirmation email sent successfully");
          }
        } catch (err) {
          console.error("Error sending confirmation email:", err);
        }
      }
    };

    sendConfirmationEmail();
    
    // Auto-redirect based on user role after a short delay
    const redirectTimer = setTimeout(() => {
      if (!loading) {
        if (profile?.role === 'salon_owner') {
          navigate('/salon-owner');
        } else if (profile?.role === 'hairdresser') {
          navigate('/hairdresser');
        } else {
          // If role can't be determined, use a general dashboard route
          navigate('/dashboard');
        }
      }
    }, 3000); // 3 second delay to allow the user to see the success message
    
    return () => clearTimeout(redirectTimer);
  }, [navigate, profile, loading, toast, emailSent, paymentId]);

  const handleRedirect = () => {
    if (profile?.role === 'salon_owner') {
      navigate('/salon-owner');
    } else if (profile?.role === 'hairdresser') {
      navigate('/hairdresser');
    } else {
      // If role can't be determined, use a general dashboard route
      navigate('/dashboard');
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
            {emailSent 
              ? "A confirmation email has been sent to your registered email address."
              : "We're preparing your confirmation email..."}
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
