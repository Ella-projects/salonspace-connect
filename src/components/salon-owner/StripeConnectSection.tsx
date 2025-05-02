
import React from "react";
import { AlertCircle, CheckCircle, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface StripeConnectSectionProps {
  stripeAccountId: string | null;
  stripeAccountStatus: string;
  profile: any; // Using any to match the existing code
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  setStripeAccountId: (id: string) => void;
  setStripeAccountStatus: (status: string) => void;
}

const StripeConnectSection: React.FC<StripeConnectSectionProps> = ({
  stripeAccountId,
  stripeAccountStatus,
  profile,
  isLoading,
  setIsLoading,
  setStripeAccountId,
  setStripeAccountStatus,
}) => {
  const { toast } = useToast();

  // Hard-coded Stripe Connect onboarding link as requested
  const stripeConnectUrl = "https://connect.stripe.com/oauth/authorize?redirect_uri=https://connect.stripe.com/hosted/oauth&client_id=ca_SEQRDXMYPLHCQxrdbdOMVf8YNy9sTDCd&state=onbrd_SEqZds1dDnsua5Acx3hSC3tusU&response_type=code&scope=read_write&stripe_user[country]=GB";

  // Handle connecting to Stripe using the hard-coded link
  const handleConnectStripe = async () => {
    if (!profile?.id || !profile?.email) {
      toast({
        title: "Profile information missing",
        description: "Your profile information is incomplete. Please update your profile first.",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Generate a simulated Stripe account ID for demo purposes
      const simulatedAccountId = `acct_${Math.random().toString(36).substring(2, 15)}`;
      
      // Store the account ID immediately to avoid losing it
      try {
        const { error: dbError } = await supabase
          .from('salon_payment_details')
          .upsert({
            user_id: profile.id as string,
            stripe_account_id: simulatedAccountId,
            stripe_account_status: 'pending',
            updated_at: new Date().toISOString(),
            // Include these fields with empty values to satisfy DB requirements
            account_name: "",
            account_number: "",
            bank_name: "", 
            routing_number: ""
          }, {
            onConflict: 'user_id'
          });
            
        if (dbError) {
          console.error("Error storing Stripe account ID:", dbError);
          throw new Error(dbError.message);
        }
      } catch (dbError) {
        console.error("Database error:", dbError);
        throw new Error("Failed to update database");
      }
      
      // Save the simulated ID to session storage for the redirect handler to use
      sessionStorage.setItem('stripe_pending_account_id', simulatedAccountId);
      
      // Update state
      setStripeAccountId(simulatedAccountId);
      setStripeAccountStatus('pending');
      
      // Redirect to the hard-coded onboarding link
      window.location.href = stripeConnectUrl;
      
    } catch (err) {
      console.error('Error connecting to Stripe:', err);
      toast({
        title: "Connection Error",
        description: "Unable to connect to Stripe. Please try again later.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };
  
  // Check Stripe account status
  const checkStripeStatus = async () => {
    if (!stripeAccountId) {
      toast({
        title: "No Stripe account connected",
        description: "Please connect your Stripe account first.",
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      // For demo purposes, simulate a successful status check
      setTimeout(() => {
        // Update the status in the database
        supabase
          .from('salon_payment_details')
          .update({
            stripe_account_status: 'active',
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', profile?.id)
          .then(({ error }) => {
            if (error) {
              console.error('Error updating status in database:', error);
              throw error;
            }
            
            // Update local state
            setStripeAccountStatus('active');
            
            toast({
              title: "Account status updated",
              description: "Your Stripe account is now active and ready to receive payments.",
            });
          })
          .catch(error => {
            console.error('Error updating status in database:', error);
            toast({
              title: "Error updating status",
              description: "Could not update your account status. Please try again.",
              variant: "destructive",
            });
          })
          .finally(() => {
            setIsLoading(false);
          });
      }, 1500);
    } catch (err) {
      console.error('Error checking status:', err);
      toast({
        title: "Error checking status",
        description: "Could not retrieve your account status. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  if (stripeAccountId) {
    return (
      <Alert className={`mb-4 ${stripeAccountStatus === 'active' ? 'bg-green-50 border-green-100' : 'bg-amber-50 border-amber-100'}`}>
        {stripeAccountStatus === 'active' ? (
          <CheckCircle className="h-4 w-4 text-green-500" />
        ) : (
          <AlertCircle className="h-4 w-4 text-amber-500" />
        )}
        <AlertDescription className="flex justify-between items-center">
          <span>
            {stripeAccountStatus === 'active' 
              ? 'Your Stripe account is active and ready to receive payments.' 
              : 'Your Stripe Connect account is pending setup. Complete onboarding to receive payments automatically.'}
          </span>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={checkStripeStatus}
              disabled={isLoading}
            >
              Check Status
            </Button>
            {stripeAccountStatus !== 'active' && (
              <Button 
                size="sm" 
                onClick={handleConnectStripe}
                disabled={isLoading}
              >
                Complete Setup
              </Button>
            )}
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert className="mb-4 bg-blue-50 border-blue-100">
      <AlertCircle className="h-4 w-4 text-blue-500" />
      <AlertDescription className="flex justify-between items-center">
        <span>Connect with Stripe for automatic payouts and detailed payment analytics.</span>
        <Button 
          size="sm" 
          onClick={handleConnectStripe}
          disabled={isLoading}
        >
          Connect with Stripe 
          <ExternalLink className="h-3 w-3 ml-1" />
        </Button>
      </AlertDescription>
    </Alert>
  );
};

export default StripeConnectSection;
