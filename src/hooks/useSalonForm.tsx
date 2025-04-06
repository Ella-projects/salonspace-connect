
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { SalonFormValues } from "@/components/salon/SalonForm";
import { createSalon, convertDateRangeForStorage, addSalonPhoto, uploadSalonPhoto } from "@/lib/supabase";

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

    if (!dateRange?.from || !dateRange?.to) {
      toast({
        title: "Date range required",
        description: "Please select availability dates for your salon.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      const { from: availabilityDateFrom, to: availabilityDateTo } = convertDateRangeForStorage(dateRange);

      const { data: salon, error } = await createSalon({
        name: values.name,
        address: values.address,
        city: values.city,
        daily_rate: values.dailyRate * 100, // Store in cents
        spaces: values.spaces,
        description: values.description,
        availability_date_from: availabilityDateFrom!,
        availability_date_to: availabilityDateTo!,
      });

      if (error || !salon) {
        console.error("Error creating salon:", error);
        toast({
          title: "Error creating listing",
          description: error?.message || "There was a problem creating your salon listing.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      if (salonPhotos.length > 0) {
        let uploadedCount = 0;
        let errorCount = 0;
        const totalPhotos = salonPhotos.length;

        const uploadPhoto = async (index: number) => {
          if (index >= salonPhotos.length) return;
          
          const file = salonPhotos[index];
          try {
            console.log(`Starting upload for photo ${index + 1}/${totalPhotos}: ${file.name}`);
            
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onloadend = async () => {
              try {
                console.log(`Sending photo ${index + 1} to upload-salon-photo edge function`);
                
                const response = await fetch('/api/upload-salon-photo', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    file: reader.result,
                    salonId: salon.id,
                    fileName: file.name,
                  }),
                });

                if (!response.ok) {
                  const errorData = await response.json();
                  console.error(`Upload failed with status ${response.status}:`, errorData);
                  throw new Error(`Failed to upload photo: ${response.statusText}`);
                }

                const data = await response.json();
                console.log(`Photo ${index + 1} uploaded successfully:`, data);
                
                const { error: photoError } = await addSalonPhoto(salon.id, data.url);
                
                if (photoError) {
                  console.error(`Error adding photo ${index + 1} to database:`, photoError);
                  throw photoError;
                }
                
                console.log(`Photo ${index + 1} added to database successfully`);
                uploadedCount++;
                
                // Update progress
                setUploadProgress(Math.round(((uploadedCount + errorCount) / totalPhotos) * 100));
              } catch (uploadError) {
                console.error(`Error uploading photo ${index + 1}:`, uploadError);
                errorCount++;
                setUploadProgress(Math.round(((uploadedCount + errorCount) / totalPhotos) * 100));
              }
              
              // Process next photo
              await uploadPhoto(index + 1);
              
              // All photos processed
              if (index + 1 >= salonPhotos.length) {
                finishSubmission(uploadedCount, errorCount);
              }
            };
          } catch (err) {
            console.error(`Error reading photo ${index + 1}:`, err);
            errorCount++;
            setUploadProgress(Math.round(((uploadedCount + errorCount) / totalPhotos) * 100));
            
            await uploadPhoto(index + 1);
            
            if (index + 1 >= salonPhotos.length) {
              finishSubmission(uploadedCount, errorCount);
            }
          }
        };
        
        // Start uploading the first photo
        await uploadPhoto(0);
      } else {
        finishSubmission(0, 0);
      }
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
  
  const finishSubmission = (uploadedCount: number, errorCount: number) => {
    if (errorCount > 0) {
      toast({
        title: "Listing created with some issues",
        description: `Your salon listing has been created with ${uploadedCount} photos. ${errorCount} photos failed to upload.`,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Listing created successfully",
        description: uploadedCount > 0 
          ? `Your salon listing has been created with ${uploadedCount} photos.` 
          : "Your salon listing has been created successfully.",
      });
    }

    setTimeout(() => {
      navigate("/salon-listings");
    }, 1500);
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
    handleSubmit,
    formSubmit: (values: SalonFormValues) => handleSubmit(values)
  };
}
