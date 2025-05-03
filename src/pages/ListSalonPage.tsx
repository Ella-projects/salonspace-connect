
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { SalonFormValues } from "@/lib/supabase/salons";
import { useSalonForm } from "@/hooks/useSalonForm";
import { supabase } from "@/integrations/supabase/client";
import { ListSalonLoadingState } from "@/components/salon/ListSalonLoadingState";
import { ListSalonHeader } from "@/components/salon/ListSalonHeader";
import { ListSalonForm } from "@/components/salon/ListSalonForm";

export default function ListSalonPage() {
  const navigate = useNavigate();
  const { session, user, profile } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [stripeAccount, setStripeAccount] = useState<{
    accountId: string | null;
    status: string;
  }>({ accountId: null, status: 'not_connected' });
  
  const {
    dateRange,
    setDateRange,
    isSubmitting,
    salonPhotos,
    setSalonPhotos,
    photoPreviewUrls,
    setPhotoPreviewUrls,
    uploadProgress,
    formSubmit
  } = useSalonForm();

  // Check if user is authenticated, has the salon_owner role, and has a Stripe account
  useEffect(() => {
    const checkUserAndStripeAccount = async () => {
      setIsLoading(true);
      
      // Check authentication
      if (!session || !user) {
        toast({
          title: "Authentication required",
          description: "Please log in to list your salon space.",
          variant: "destructive",
        });
        navigate('/auth/login');
        return;
      }

      // Check if user is a salon owner
      if (profile && profile.role !== 'salon_owner') {
        toast({
          title: "Access restricted",
          description: "Only salon owners can list salon spaces.",
          variant: "destructive",
        });
        navigate('/');
        return;
      }
      
      // Check if user has connected a Stripe account
      try {
        const { data, error } = await supabase
          .from('salon_payment_details')
          .select('stripe_account_id, stripe_account_status')
          .eq('user_id', user.id)
          .maybeSingle();
          
        if (error) {
          console.error('Error checking Stripe account:', error);
        }
        
        if (data && data.stripe_account_id) {
          setStripeAccount({
            accountId: data.stripe_account_id,
            status: data.stripe_account_status || 'pending'
          });
        }
        
      } catch (err) {
        console.error('Error fetching Stripe account:', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkUserAndStripeAccount();
  }, [session, user, profile, navigate, toast]);

  const handleSubmit = (values: SalonFormValues) => {
    // Prevent form submission if no Stripe account
    if (!stripeAccount.accountId) {
      toast({
        title: "Stripe connection required",
        description: "Please connect your Stripe account before listing your salon.",
        variant: "destructive",
      });
      return;
    }
    
    // The values are already properly typed from the ListSalonForm component
    formSubmit(values);
  };

  const handleFormButtonClick = () => {
    // Prevent form submission if no Stripe account
    if (!stripeAccount.accountId) {
      toast({
        title: "Stripe connection required",
        description: "Please connect your Stripe account before listing your salon.",
        variant: "destructive",
      });
      return;
    }
    
    const formElement = document.querySelector('form');
    if (formElement) {
      formElement.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }
  };

  // Show loading state while checking authentication and Stripe account
  if (isLoading) {
    return <ListSalonLoadingState />;
  }

  // Show the salon listing form
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />
      <main className="flex-1">
        <ListSalonHeader />
        <ListSalonForm
          stripeAccount={stripeAccount}
          dateRange={dateRange}
          setDateRange={setDateRange}
          isSubmitting={isSubmitting}
          salonPhotos={salonPhotos}
          setSalonPhotos={setSalonPhotos}
          photoPreviewUrls={photoPreviewUrls}
          setPhotoPreviewUrls={setPhotoPreviewUrls}
          uploadProgress={uploadProgress}
          handleSubmit={handleSubmit}
          handleFormButtonClick={handleFormButtonClick}
        />
      </main>
      <Footer />
    </div>
  );
}
