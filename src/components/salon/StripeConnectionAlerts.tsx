
import React from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StripeConnectionAlertsProps {
  stripeAccount: {
    accountId: string | null;
    status: string;
  };
}

export const StripeConnectionAlerts: React.FC<StripeConnectionAlertsProps> = ({ stripeAccount }) => {
  const navigate = useNavigate();
  
  if (!stripeAccount.accountId) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Stripe Connection Required</AlertTitle>
        <AlertDescription className="flex flex-col gap-4">
          <p>
            You need to connect your Stripe account before you can list your salon space. 
            This enables you to receive payments directly from hairdressers who book your space.
          </p>
          <Button 
            onClick={() => navigate('/salon-owner-dashboard?tab=payments')} 
            className="w-full sm:w-auto"
          >
            Set up Stripe Connection <ExternalLink className="h-4 w-4 ml-2" />
          </Button>
        </AlertDescription>
      </Alert>
    );
  }
  
  if (stripeAccount.status === 'pending') {
    return (
      <Alert className="mb-6 bg-amber-50 border-amber-200">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertTitle className="text-amber-800">Stripe Account Pending Setup</AlertTitle>
        <AlertDescription className="text-amber-700">
          Your Stripe account is connected but still pending complete setup. You can proceed with listing your salon,
          but you'll need to complete your Stripe account setup to receive payments.
        </AlertDescription>
      </Alert>
    );
  }
  
  return null;
};
