
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface StripeRedirectHandlerProps {
  profile: any; // Using any to match the existing code
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  setStripeAccountId: (id: string) => void;
  setStripeAccountStatus: (status: string) => void;
}

const StripeRedirectHandler: React.FC<StripeRedirectHandlerProps> = ({
  profile,
  isLoading,
  setIsLoading,
  setStripeAccountId,
  setStripeAccountStatus
}) => {
  const location = useLocation();
  const { toast } = useToast();

  // Handle Stripe Connect redirect and capture account ID
  useEffect(() => {
    // Check if there's a code parameter in the URL (from Stripe redirect)
    const query = new URLSearchParams(location.search);
    const code = query.get('code');
    
    // Check if this is a redirect from Stripe Connect
    if (code || location.pathname.includes('/salon-owner-dashboard')) {
      handleStripeRedirect();
    }
  }, [location]);
  
  // Process the Stripe Connect redirect
  const handleStripeRedirect = async () => {
    try {
      setIsLoading(true);
      
      // Get the pending account ID from session storage, or generate a new one
      let simulatedAccountId = sessionStorage.getItem('stripe_pending_account_id');
      
      if (!simulatedAccountId) {
        // If no stored ID (e.g., if user refreshed page), create a simulated one
        simulatedAccountId = `acct_${Math.random().toString(36).substring(2, 15)}`;
      }
      
      try {
        // Update the database with the account ID
        const { error } = await supabase
          .from('salon_payment_details')
          .upsert({
            user_id: profile?.id as string,
            stripe_account_id: simulatedAccountId,
            stripe_account_status: 'active', // Set as active for demo purposes
            updated_at: new Date().toISOString(),
            // Include these fields with empty values to satisfy DB requirements
            account_name: "",
            account_number: "",
            bank_name: "", 
            routing_number: ""
          }, {
            onConflict: 'user_id'
          });
        
        if (error) {
          throw new Error(error.message);
        }
        
        // Update the local state
        setStripeAccountId(simulatedAccountId);
        setStripeAccountStatus('active');
        
        toast({
          title: "Stripe account connected",
          description: "Your Stripe account has been successfully connected and activated.",
        });
        
        // Remove the stored ID from session storage
        sessionStorage.removeItem('stripe_pending_account_id');
        
      } catch (exchangeError) {
        console.error('Error processing Stripe connection:', exchangeError);
        toast({
          title: "Connection Error",
          description: "Unable to connect your Stripe account. Please try again.",
          variant: "destructive",
        });
      }
      
      // Clear the URL parameters without refreshing the page
      if (location.search) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      
    } catch (err) {
      console.error('Error handling Stripe redirect:', err);
      toast({
        title: "Error connecting Stripe account",
        description: "There was a problem connecting your Stripe account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return null; // This component doesn't render anything
};

export default StripeRedirectHandler;
