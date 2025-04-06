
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

export default function ListSalonPage() {
  const navigate = useNavigate();
  const { session, user, profile } = useAuth();
  const { toast } = useToast();
  const [formValues, setFormValues] = useState<SalonFormValues | undefined>();
  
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

  // Check if user is authenticated and has the salon_owner role
  useEffect(() => {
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
  }, [session, user, profile, navigate, toast]);

  const handleFormSubmit = (values: SalonFormValues) => {
    setFormValues(values);
    formSubmit(values);
  };

  const handleFormButtonClick = () => {
    const formElement = document.querySelector('form');
    if (formElement) {
      formElement.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }
  };

  // Show loading state while checking authentication
  if (!session || !user) {
    return null; // Return nothing while redirecting
  }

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
          <Card>
            <CardHeader>
              <CardTitle>Salon Details</CardTitle>
              <CardDescription>
                Provide information about your salon space to attract the right professionals.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SalonForm 
                onSubmit={handleFormSubmit}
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
              />
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
