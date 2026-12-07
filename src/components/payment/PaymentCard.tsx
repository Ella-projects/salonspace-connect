
import React, { useState, useEffect } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle } from 'lucide-react';
import { usePayment } from '@/contexts/PaymentContext';

interface PaymentCardProps {
  amount: number;
  onSuccess?: () => void;
  onCancel?: () => void;
  description: string;
  salonId?: string;
  salonOwnerId?: string;
}

const PaymentCard: React.FC<PaymentCardProps> = ({ 
  amount, 
  onSuccess, 
  onCancel,
  description,
  salonId,
  salonOwnerId
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [stripeReady, setStripeReady] = useState(false);
  const { toast } = useToast();
  const { initiatePayment, isProcessing } = usePayment();

  useEffect(() => {
    // Check if Stripe is properly initialized
    console.log("PaymentCard: Checking stripe initialization", {
      stripeAvailable: !!stripe,
      elementsAvailable: !!elements
    });
    
    if (stripe && elements) {
      setStripeReady(true);
    }
  }, [stripe, elements]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("PaymentCard: Submit pressed", {
      salonId,
      salonOwnerId,
      amount
    });

    if (!stripe || !elements) {
      console.error("PaymentCard: Stripe not loaded");
      toast({
        title: "Stripe not loaded",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
      return;
    }

    if (!salonId) {
      console.error("PaymentCard: Missing salonId");
      toast({
        title: "Missing information",
        description: "Salon information is required for payment processing.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      console.log("PaymentCard: Starting payment flow through context...");
      // We now use the initiatePayment method from the PaymentContext
      // which handles the direct Stripe Connect checkout flow
      await initiatePayment(amount, description, salonId, salonOwnerId);
      
      // If we reach here, it means the user is being redirected to Stripe Checkout
      console.log("PaymentCard: Payment initiated, expecting redirect");
      
    } catch (error) {
      console.error("PaymentCard: Payment initiation error", error);
      toast({
        title: "Payment failed",
        description: typeof error === 'string' ? error : "There was an error processing your payment.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  if (!stripeReady) {
    console.log("PaymentCard: Stripe not ready yet, showing loading state");
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Loading Payment System</CardTitle>
          <CardDescription>
            Please wait while we initialize the payment system...
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-6">
          <div className="animate-pulse flex flex-col items-center">
            <AlertCircle className="h-10 w-10 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">If this takes too long, please refresh the page.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  console.log("PaymentCard: Rendering payment form", { 
    amount,
    isLoading: loading,
    isProcessing 
  });
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Complete Payment</CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Card Details
            </label>
            <div className="p-3 border rounded-md">
              <CardElement
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#424770',
                      '::placeholder': {
                        color: '#aab7c4',
                      },
                    },
                    invalid: {
                      color: '#9e2146',
                    },
                  },
                }}
              />
            </div>
          </div>
          <div className="text-lg font-medium mb-4">
            Total: £{(amount / 100).toFixed(2)}
          </div>
          <div className="flex justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              disabled={loading || isProcessing}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!stripe || loading || isProcessing}
            >
              {loading || isProcessing ? "Processing..." : "Pay Now"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default PaymentCard;
