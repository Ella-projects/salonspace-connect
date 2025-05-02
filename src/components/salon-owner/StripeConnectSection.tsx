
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

  // Handle connecting to Stripe with Standard Connect URL
  const handleConnectStripe = () => {
    // Your actual Stripe Connect client ID
    const clientId = "ca_SEQRDXMYPLHCQxrdbdOMVf8YNy9sTDCd"; 
    
    // Use the redirect URI that's registered with your Stripe application
    // This should be an allowed URI in your Stripe Connect application settings
    const redirectUrl = "https://connect.stripe.com/hosted/oauth";
    
    // Construct state with user info for verification on return
    // We'll still include the actual return URL we want in the state
    const actualReturnUrl = `${window.location.origin}/salon-owner-dashboard`;
    const state = btoa(JSON.stringify({
      userId: profile?.id,
      returnUrl: actualReturnUrl
    }));
    
    // Construct the complete Stripe Connect URL with parameters
    const connectUrl = `https://connect.stripe.com/oauth/authorize?` +
      `response_type=code` +
      `&client_id=${clientId}` +
      `&scope=read_write` +
      `&redirect_uri=${encodeURIComponent(redirectUrl)}` +
      `&state=${encodeURIComponent(state)}` +
      `&suggested_capabilities[]=transfers` +
      `&stripe_user[email]=${encodeURIComponent(profile?.email || '')}` +
      `&stripe_user[first_name]=${encodeURIComponent(profile?.full_name?.split(' ')[0] || '')}` +
      `&stripe_user[last_name]=${encodeURIComponent(profile?.full_name?.split(' ').slice(1).join(' ') || '')}` + 
      `&stripe_user[business_name]=${encodeURIComponent("Salon Business")}`;
    
    // Redirect to Stripe Connect
    window.location.href = connectUrl;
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
      // Call the Supabase edge function to check account status
      const { data, error } = await supabase.functions.invoke("check-connect-account", {
        body: { accountId: stripeAccountId }
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      if (data && data.status) {
        // Update the status in the database
        await supabase
          .from('salon_payment_details')
          .update({
            stripe_account_status: data.status,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', profile?.id);
        
        // Update local state
        setStripeAccountStatus(data.status);
        
        toast({
          title: "Account status updated",
          description: `Your Stripe account status is ${data.status}.`,
        });
      } else {
        toast({
          title: "Account status",
          description: `Your Stripe account (${stripeAccountId.substring(0, 8)}...) status is ${stripeAccountStatus}.`,
        });
      }
    } catch (err) {
      console.error('Error checking status:', err);
      toast({
        title: "Error checking status",
        description: "Could not retrieve your account status. Please try again.",
        variant: "destructive",
      });
    } finally {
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
