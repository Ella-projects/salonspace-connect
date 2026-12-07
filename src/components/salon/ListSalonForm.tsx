
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SalonForm } from "@/components/salon/SalonForm";
import { PhotoUploader } from "@/components/salon/PhotoUploader";
import { SalonFormActions } from "@/components/salon/SalonFormActions";
import { StripeConnectionAlerts } from "@/components/salon/StripeConnectionAlerts";
import { DateRange } from "react-day-picker";
import { SalonFormValues } from "@/lib/supabase/salons";

interface ListSalonFormProps {
  stripeAccount: {
    accountId: string | null;
    status: string;
  };
  dateRange: DateRange | undefined;
  setDateRange: (range: DateRange | undefined) => void;
  isSubmitting: boolean;
  salonPhotos: File[];
  setSalonPhotos: (photos: File[]) => void;
  photoPreviewUrls: string[];
  setPhotoPreviewUrls: (urls: string[]) => void;
  uploadProgress: number;
  handleSubmit: (values: SalonFormValues) => void;
  handleFormButtonClick: () => void;
}

export const ListSalonForm: React.FC<ListSalonFormProps> = ({
  stripeAccount,
  dateRange,
  setDateRange,
  isSubmitting,
  salonPhotos,
  setSalonPhotos,
  photoPreviewUrls,
  setPhotoPreviewUrls,
  uploadProgress,
  handleSubmit,
  handleFormButtonClick
}) => {
  const [formValues, setFormValues] = useState<SalonFormValues>({
    name: '',
    address: '',
    city: '',
    dailyRate: 0,
    spaces: 1,
    description: '',
    hasAvailability: false,
    amenities: []
  });

  // Create a wrapper function to update internal form values state
  const onSubmit = (values: SalonFormValues) => {
    // Create a properly typed complete values object with all required properties
    const completeValues: SalonFormValues = {
      name: values.name || '',
      address: values.address || '',
      city: values.city || '',
      dailyRate: values.dailyRate || 0,
      weeklyRate: values.weeklyRate,
      hourlyRate: values.hourlyRate,
      openHour: values.openHour,
      closeHour: values.closeHour,
      spaces: values.spaces || 1,
      description: values.description || '',
      hasAvailability: values.hasAvailability || false,
      amenities: values.amenities || []
    };
    
    setFormValues(completeValues);
    handleSubmit(completeValues);
  };

  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
      <StripeConnectionAlerts stripeAccount={stripeAccount} />
      
      <Card>
        <CardHeader>
          <CardTitle>Salon details</CardTitle>
          <CardDescription>
            What hairdressers will see when they search
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SalonForm 
            onSubmit={onSubmit}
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
  );
};
