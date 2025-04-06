
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building, Camera, DollarSign, MapPin, Info, Calendar, Users } from "lucide-react";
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
import { createSalon, convertDateRangeForStorage } from "@/lib/supabase";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Define the form schema with Zod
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

  // Setup form with react-hook-form and zod validation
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

  const handleSubmit = async (values: SalonFormValues) => {
    // Check for authenticated user
    if (!session || !user) {
      toast({
        title: "Authentication required",
        description: "You must be logged in to list a salon.",
        variant: "destructive",
      });
      navigate("/auth/login");
      return;
    }

    // Check for date range
    if (!dateRange?.from || !dateRange?.to) {
      toast({
        title: "Date range required",
        description: "Please select availability dates for your salon.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { from: availabilityDateFrom, to: availabilityDateTo } = convertDateRangeForStorage(dateRange);

      // Create salon in database
      const { data: salon, error } = await createSalon({
        name: values.name,
        address: values.address,
        city: values.city,
        daily_rate: values.dailyRate * 100, // Convert to cents for consistency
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

      // Success!
      toast({
        title: "Listing created successfully",
        description: "Your salon listing has been created and is now visible to hairdressers.",
      });

      // Redirect to salon listings page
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
                      <div className="mt-2 border-2 border-dashed border-muted rounded-lg p-6 text-center">
                        <Camera className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                        <div className="text-sm text-muted-foreground mb-2">
                          Drag and drop photos here, or click to select files
                        </div>
                        <Button type="button" variant="outline" size="sm">
                          Upload Photos
                        </Button>
                        <FormDescription className="mt-2">
                          Photo upload will be available in a future update
                        </FormDescription>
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
