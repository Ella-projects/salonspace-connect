import { useState } from "react";
import { DateRange } from "react-day-picker";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { SalonFormValues } from "@/lib/supabase/salons";
import { createSalon } from "@/lib/supabase/salons";
import { convertDateRangeForStorage } from "@/lib/supabase/utils";
import { uploadSalonPhoto, addSalonPhoto } from "@/lib/supabase/photos";
import { supabase } from "@/integrations/supabase/client";

export function useSalonForm() {
  const navigate = useNavigate();
  const { session, user } = useAuth();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [salonPhotos, setSalonPhotos] = useState<File[]>([]);
  const [photoPreviewUrls, setPhotoPreviewUrls] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const handleSubmit = async (values: SalonFormValues) => {
    if (!session || !user) {
      toast({
        title: "Authentication required",
        description: "You must be logged in to list a salon.",
        variant: "destructive",
      });
      navigate("/auth/login");
      return;
    }

    // Check if user has connected a Stripe account
    const { data: stripeAccount, error: stripeError } = await supabase
      .from('salon_payment_details')
      .select('stripe_account_id, stripe_account_status')
      .eq('user_id', user.id)
      .maybeSingle();
      
    if (stripeError) {
      console.error("Error checking Stripe account:", stripeError);
    }
    
    // Validate Stripe account connection
    if (!stripeAccount?.stripe_account_id) {
      toast({
        title: "Stripe connection required",
        description: "You must connect your Stripe account before listing a salon.",
        variant: "destructive",
      });
      return;
    }

    // Only validate dates if hasAvailability is true
    if (values.hasAvailability && (!dateRange?.from)) {
      toast({
        title: "Start date selection required",
        description: "Please select at least a start date for availability.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      // Process date range based on availability setting
      const { from: availabilityDateFrom, to: availabilityDateTo } = 
        values.hasAvailability && dateRange?.from 
          ? convertDateRangeForStorage(dateRange)
          : { from: null, to: null };

      // Log the dates being saved
      console.log("Saving salon with dates:", { availabilityDateFrom, availabilityDateTo });

      // Create salon with proper values object structure
      const result = await createSalon({
        name: values.name,
        address: values.address,
        city: values.city,
        dailyRate: values.dailyRate, // No multiplication here, handled in createSalon
        weeklyRate: values.weeklyRate,
        hourlyRate: values.hourlyRate,
        openHour: values.openHour,
        closeHour: values.closeHour,
        spaces: values.spaces,
        description: values.description,
        amenities: values.amenities,
        availability_date_from: availabilityDateFrom,
        availability_date_to: availabilityDateTo,
      }, user.id);

      if (result.error || !result.data) {
        console.error("Error creating salon:", result.error);
        toast({
          title: "Error creating listing",
          description: result.error?.message || "There was a problem creating your salon listing.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      const salon = result.data;

      // Tell hairdressers who asked for alerts in this city. A failure here must not hold up the listing.
      supabase.functions
        .invoke("notify-new-salon", { body: { salonId: salon.id } })
        .then(({ error }) => error && console.error("Alert emails failed:", error));

      if (salonPhotos.length > 0) {
        let uploadedCount = 0;
        let errorCount = 0;
        const totalPhotos = salonPhotos.length;

        // Upload photos sequentially
        for (let i = 0; i < salonPhotos.length; i++) {
          try {
            const file = salonPhotos[i];
            console.log(`Uploading photo ${i + 1}/${totalPhotos}: ${file.name}`);
            
            // Upload photo to storage
            const photoUrl = await uploadSalonPhoto(salon.id, file, (progress) => {
              // Update progress for current photo only
              const overallProgress = ((i / totalPhotos) * 100) + (progress / totalPhotos);
              setUploadProgress(Math.round(overallProgress));
            });
            
            if (photoUrl) {
              // Link photo to salon in database
              const { error: photoError } = await addSalonPhoto(salon.id, photoUrl);
              
              if (photoError) {
                console.error(`Error linking photo ${i + 1} to salon:`, photoError);
                errorCount++;
              } else {
                uploadedCount++;
                console.log(`Photo ${i + 1} uploaded and linked successfully`);
              }
            } else {
              errorCount++;
              console.error(`Failed to upload photo ${i + 1}`);
            }
          } catch (err) {
            console.error(`Error processing photo ${i + 1}:`, err);
            errorCount++;
          }
          
          // Update progress after each photo (complete or error)
          setUploadProgress(Math.round(((i + 1) / totalPhotos) * 100));
        }

        if (errorCount > 0) {
          toast({
            title: "Listing created with some issues",
            description: `Your salon listing has been created with ${uploadedCount} photos. ${errorCount} photos failed to upload.`,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Listing created successfully",
            description: `Your salon listing has been created with ${uploadedCount} photos.`,
          });
        }
      } else {
        toast({
          title: "Listing created successfully",
          description: "Your salon listing has been created without photos.",
        });
      }

      // Navigate to listings page after successful creation
      setTimeout(() => {
        navigate("/salon-listings");
      }, 1500);
    } catch (err) {
      console.error("Unexpected error:", err);
      toast({
        title: "Something went wrong",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  return {
    dateRange,
    setDateRange,
    isSubmitting,
    salonPhotos,
    setSalonPhotos,
    photoPreviewUrls,
    setPhotoPreviewUrls,
    uploadProgress,
    formSubmit: (values: SalonFormValues) => handleSubmit(values)
  };
}
