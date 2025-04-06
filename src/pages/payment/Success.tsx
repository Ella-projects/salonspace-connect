
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const { profile, loading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Show success toast when the page loads
    toast({
      title: "Payment Successful",
      description: "Your payment has been processed successfully.",
      variant: "default",
    });
    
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
  }, [navigate, profile, loading, toast]);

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
            A confirmation email has been sent to your registered email address.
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
