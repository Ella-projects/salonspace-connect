
import React from "react";
import { AlertCircle, CheckCircle, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { createConnectAccount, verifyConnectAccount } from "@/lib/stripe";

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

  // Handle connecting to Stripe using our edge function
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
      // Call our edge function to create a Stripe account and get an account link
      const response = await createConnectAccount({
        userId: profile.id as string,
        email: profile.email as string,
        name: profile.full_name,
        redirectUrl: `${window.location.origin}/salon-owner-dashboard?tab=payments`,
      });
      
      if (!response.success) {
        throw new Error(response.error || "Failed to create Stripe account");
      }
      
      // Store the account ID in the database
      try {
        // First check if a record already exists
        const { data: existingRecord, error: fetchError } = await supabase
          .from('salon_payment_details')
          .select('user_id')
          .eq('user_id', profile.id)
          .maybeSingle();
          
        if (fetchError) {
          console.error('Error checking for existing record:', fetchError);
        }
        
        let dbError;
        
        if (existingRecord) {
          // Update existing record
          const { error } = await supabase
            .from('salon_payment_details')
            .update({
              stripe_account_id: response.accountId,
              stripe_account_status: 'pending',
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', profile.id);
            
          dbError = error;
        } else {
          // Create new record
          const { error } = await supabase
            .from('salon_payment_details')
            .insert({
              user_id: profile.id as string,
              stripe_account_id: response.accountId,
              stripe_account_status: 'pending',
              updated_at: new Date().toISOString(),
              // Include these fields with default values
              account_name: "",
              account_number: "",
              bank_name: "", 
              routing_number: ""
            });
            
          dbError = error;
        }
        
        if (dbError) {
          console.error("Error storing Stripe account ID:", dbError);
          throw new Error(dbError.message);
        }
      } catch (dbError: any) {
        console.error("Database error:", dbError);
        throw new Error(`Failed to update database: ${dbError.message}`);
      }
      
      // Update state
      setStripeAccountId(response.accountId);
      setStripeAccountStatus('pending');
      
      // Redirect to the Stripe onboarding URL
      window.location.href = response.accountLinkUrl;
      
    } catch (err: any) {
      console.error('Error connecting to Stripe:', err);
      toast({
        title: "Connection Error",
        description: err.message || "Unable to connect to Stripe. Please try again later.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };
  
  // Check Stripe account status using our edge function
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
      // Call our edge function to check account status
      const response = await verifyConnectAccount(stripeAccountId);
      
      // Update the status in the database and state based on the response
      await updateStripeStatus(response.status);
      
    } catch (err: any) {
      console.error('Error checking status:', err);
      toast({
        title: "Error checking status",
        description: err.message || "Could not retrieve your account status. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };
  
  // Extract database update to a separate function to properly handle Promise
  const updateStripeStatus = async (status: string) => {
    try {
      const { error } = await supabase
        .from('salon_payment_details')
        .update({
          stripe_account_status: status,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', profile?.id);
      
      if (error) {
        throw error;
      }
      
      // Update local state
      setStripeAccountStatus(status);
      
      toast({
        title: "Account status updated",
        description: status === 'active' 
          ? "Your Stripe account is now active and ready to receive payments." 
          : "Your Stripe account status has been updated.",
      });
    } catch (error: any) {
      console.error('Error updating status in database:', error);
      toast({
        title: "Error updating status",
        description: `Could not update your account status: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Open the Stripe dashboard in a new window
  const openStripeDashboard = () => {
    // Updated to include the stripeAccountId in the URL
    if (stripeAccountId) {
      window.open(`https://dashboard.stripe.com/${stripeAccountId}/dashboard`, '_blank');
    } else {
      window.open('https://dashboard.stripe.com/dashboard', '_blank');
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
            {stripeAccountStatus === 'active' && (
              <Button
                size="sm"
                variant="outline"
                className="border-green-200 hover:bg-green-50"
                onClick={openStripeDashboard}
              >
                Stripe Dashboard <ExternalLink className="h-3 w-3 ml-1" />
              </Button>
            )}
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
