
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SalonForm, SalonFormValues } from "@/components/salon/SalonForm";
import { PhotoUploader } from "@/components/salon/PhotoUploader";
import { SalonFormActions } from "@/components/salon/SalonFormActions";
import { useSalonForm } from "@/hooks/useSalonForm";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export default function ListSalonPage() {
  const navigate = useNavigate();
  const { session, user, profile } = useAuth();
  const { toast } = useToast();
  const [formValues, setFormValues] = useState<SalonFormValues>({
    name: '',
    address: '',
    city: '',
    dailyRate: 0,
    spaces: 1,
    description: '',
    hasAvailability: false
  });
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

  const handleSubmit = async (values: SalonFormValues) => {
    // Prevent form submission if no Stripe account
    if (!stripeAccount.accountId) {
      toast({
        title: "Stripe connection required",
        description: "Please connect your Stripe account before listing your salon.",
        variant: "destructive",
      });
      return;
    }
    
    // Ensure all required fields are present with non-optional types
    const completeValues: SalonFormValues = {
      name: values.name || '', // Ensure name is not undefined
      address: values.address || '', // Ensure address is not undefined
      city: values.city || '', // Ensure city is not undefined
      dailyRate: values.dailyRate || 0, // Ensure dailyRate is not undefined
      spaces: values.spaces || 1, // Ensure spaces is not undefined
      description: values.description || '', // Ensure description is not undefined
      hasAvailability: values.hasAvailability || false // Ensure hasAvailability is not undefined
    };
    
    setFormValues(completeValues);
    formSubmit(completeValues); // Now passing a value that fully matches SalonFormValues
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
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <NavBar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center p-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Show the salon listing form
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />
      <main className="flex-1">
        <div className="bg-accent/10 py-12 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">List Your Salon Space</h1>
              <p className="text-muted-foreground mb-6">
                Connect with independent hairdressers looking for their next salon space. Create a listing to showcase what makes your salon special.
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-3xl py-8 px-4">
          {!stripeAccount.accountId && (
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
          )}
          
          {stripeAccount.status === 'pending' && (
            <Alert className="mb-6 bg-amber-50 border-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertTitle className="text-amber-800">Stripe Account Pending Setup</AlertTitle>
              <AlertDescription className="text-amber-700">
                Your Stripe account is connected but still pending complete setup. You can proceed with listing your salon,
                but you'll need to complete your Stripe account setup to receive payments.
              </AlertDescription>
            </Alert>
          )}
          
          <Card>
            <CardHeader>
              <CardTitle>Salon Details</CardTitle>
              <CardDescription>
                Provide information about your salon space to attract the right professionals.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SalonForm 
                onSubmit={handleSubmit}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                isSubmitting={isSubmitting}
              >
                <PhotoUploader
                  photos={salonPhotos}
                  onPhotosChange={setSalonPhotos}
                  previewUrls={photoPreviewUrls}
                  onPreviewUrlsChange={setPhotoPreviewUrls}
                  isSubmitting={isSubmitting}
                  uploadProgress={uploadProgress}
                />
              </SalonForm>
              
              <Separator className="my-6" />
              
              <SalonFormActions 
                isSubmitting={isSubmitting}
                onSubmit={handleFormButtonClick}
                dateRange={dateRange}
                formValues={formValues}
                isDisabled={!stripeAccount.accountId}
              />
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
