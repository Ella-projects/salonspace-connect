
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building, Camera, DollarSign, MapPin, Info, Calendar, Users, Trash2, Upload } from "lucide-react";
import { DateRange } from "react-day-picker";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { DateRangePicker } from "@/components/DateRangePicker";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { createSalon, convertDateRangeForStorage, addSalonPhoto } from "@/lib/supabase";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const salonFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(2, "City must be at least 2 characters"),
  dailyRate: z.coerce.number().min(1, "Rate must be at least $1"),
  spaces: z.coerce.number().min(1, "Must have at least 1 chair"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type SalonFormValues = z.infer<typeof salonFormSchema>;

export default function ListSalonPage() {
  const navigate = useNavigate();
  const { session, user } = useAuth();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [salonPhotos, setSalonPhotos] = useState<File[]>([]);
  const [photoPreviewUrls, setPhotoPreviewUrls] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const form = useForm<SalonFormValues>({
    resolver: zodResolver(salonFormSchema),
    defaultValues: {
      name: "",
      address: "",
      city: "",
      dailyRate: undefined,
      spaces: 1,
      description: "",
    },
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      
      // Validate file types and sizes
      const validFiles = newFiles.filter(file => {
        const isValidType = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type);
        const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB max
        
        if (!isValidType) {
          toast({
            title: "Invalid file type",
            description: `${file.name} is not a supported image type. Please use JPG, PNG or WebP.`,
            variant: "destructive",
          });
        }
        
        if (!isValidSize) {
          toast({
            title: "File too large",
            description: `${file.name} exceeds the 5MB size limit.`,
            variant: "destructive",
          });
        }
        
        return isValidType && isValidSize;
      });
      
      if (validFiles.length === 0) return;
      
      const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
      
      setSalonPhotos(prevPhotos => [...prevPhotos, ...validFiles]);
      setPhotoPreviewUrls(prevUrls => [...prevUrls, ...newPreviewUrls]);
      
      e.target.value = '';
    }
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photoPreviewUrls[index]);
    
    setSalonPhotos(prevPhotos => 
      prevPhotos.filter((_, i) => i !== index)
    );
    setPhotoPreviewUrls(prevUrls => 
      prevUrls.filter((_, i) => i !== index)
    );
  };

  React.useEffect(() => {
    return () => {
      photoPreviewUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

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
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Salon Name</FormLabel>
                          <div className="relative">
                            <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                            <FormControl>
                              <Input
                                placeholder="Enter your salon name"
                                className="pl-10"
                                {...field}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Address</FormLabel>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                              <FormControl>
                                <Input
                                  placeholder="Street address"
                                  className="pl-10"
                                  {...field}
                                />
                              </FormControl>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>City</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="City"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="dailyRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Daily Rate ($)</FormLabel>
                            <div className="relative">
                              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="0.00"
                                  className="pl-10"
                                  {...field}
                                />
                              </FormControl>
                            </div>
                            <FormDescription>
                              Enter the daily rate in dollars
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div>
                        <FormLabel htmlFor="availability">Availability Dates</FormLabel>
                        <DateRangePicker
                          dateRange={dateRange}
                          onDateRangeChange={setDateRange}
                        />
                        {(!dateRange?.from || !dateRange?.to) && (
                          <p className="text-sm font-medium text-destructive mt-1">
                            Please select availability dates
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="spaces"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Chair Spaces Available</FormLabel>
                            <div className="relative">
                              <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                              <FormControl>
                                <Input
                                  type="number"
                                  min="1"
                                  placeholder="Number of chairs/spaces"
                                  className="pl-10"
                                  {...field}
                                />
                              </FormControl>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <div className="relative">
                            <Info className="absolute left-3 top-3 text-muted-foreground h-4 w-4" />
                            <FormControl>
                              <Textarea
                                placeholder="Describe your salon space, amenities, and what makes it special..."
                                className="pl-10 min-h-[120px]"
                                {...field}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div>
                      <FormLabel>Photos</FormLabel>
                      <div className="mt-2 border-2 border-dashed border-muted rounded-lg p-6">
                        {photoPreviewUrls.length > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
                            {photoPreviewUrls.map((url, index) => (
                              <div key={index} className="relative group aspect-square">
                                <img 
                                  src={url} 
                                  alt={`Salon photo ${index + 1}`}
                                  className="w-full h-full object-cover rounded-md"
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <Button 
                                    type="button"
                                    variant="destructive" 
                                    size="icon"
                                    onClick={() => removePhoto(index)}
                                  >
                                    <Trash2 className="h-5 w-5" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center">
                            <Camera className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                            <div className="text-sm text-muted-foreground mb-2">
                              Drag and drop photos here, or click to select files
                            </div>
                          </div>
                        )}
                        <div className="flex justify-center">
                          <label htmlFor="photo-upload">
                            <Button type="button" variant="outline" size="sm" className="cursor-pointer">
                              <Upload className="mr-2 h-4 w-4" />
                              Upload Photos
                            </Button>
                            <input
                              id="photo-upload"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              multiple
                              onChange={handlePhotoUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                        {isSubmitting && uploadProgress > 0 && uploadProgress < 100 && (
                          <div className="mt-4">
                            <div className="bg-muted rounded-full h-2 overflow-hidden">
                              <div 
                                className="bg-primary h-full transition-all duration-300 ease-in-out"
                                style={{ width: `${uploadProgress}%` }}
                              ></div>
                            </div>
                            <p className="text-xs text-center mt-1 text-muted-foreground">
                              Uploading photos: {uploadProgress}% complete
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex flex-col sm:flex-row gap-3 justify-end">
                    <Button type="button" variant="outline" onClick={() => navigate("/")}>
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="sm:min-w-[120px]"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Submitting..." : "Submit Listing"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
