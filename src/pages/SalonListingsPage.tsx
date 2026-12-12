import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";
import { DateRange } from "react-day-picker";

import Header from "@/components/salon-owner/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Building, Calendar, Camera, PoundSterling, Info, MapPin, PlusCircle, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { DateRangePicker } from "@/components/DateRangePicker";
import ReviewReplies from "@/components/salon-owner/ReviewReplies";
import { AmenityPicker } from "@/components/salon/AmenityPicker";
import { amenityLabel } from "@/lib/amenities";
import { hourLabel } from "@/lib/hours";
import { getUserSalons, updateSalon, Salon } from "@/lib/supabase";
import { convertDateRangeForStorage } from "@/lib/supabase/utils";
import { format } from "date-fns";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function SalonListingsPage() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [salonListings, setSalonListings] = useState<Salon[]>([]);
  const [viewSalonId, setViewSalonId] = useState<string | null>(null);
  const [editSalonId, setEditSalonId] = useState<string | null>(null);
  const [editDateRange, setEditDateRange] = useState<DateRange | undefined>();
  const [hasAvailability, setHasAvailability] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  useEffect(() => {
    const fetchSalons = async () => {
      try {
        const { data: salons, error } = await getUserSalons();
        
        if (error) {
          console.error("Error fetching salons:", error);
          toast({
            title: "Error loading salons",
            description: error.message || "Failed to load your salon listings",
            variant: "destructive"
          });
          return;
        }
        
        setSalonListings(salons || []);
      } catch (err) {
        console.error("Unexpected error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSalons();
  }, [toast]);

  if (!profile) {
    return <ErrorState message="Unable to load your profile. Please try logging in again." />;
  }

  const [editAmenities, setEditAmenities] = useState<string[]>([]);

  const selectedSalon = salonListings.find(salon => 
    salon.id === viewSalonId || salon.id === editSalonId
  );

  useEffect(() => {
    if (editSalonId && selectedSalon) {
      setEditAmenities(selectedSalon.amenities || []);
      const hasDates = Boolean(selectedSalon.availability_date_from && selectedSalon.availability_date_to);
      setHasAvailability(hasDates);
      
      if (hasDates) {
        const fromDate = selectedSalon.availability_date_from ? new Date(selectedSalon.availability_date_from) : undefined;
        const toDate = selectedSalon.availability_date_to ? new Date(selectedSalon.availability_date_to) : undefined;
        
        if (fromDate) {
          setEditDateRange({ from: fromDate, to: toDate || fromDate });
        }
      } else {
        setEditDateRange(undefined);
      }
    } else {
      setHasAvailability(true);
      setEditDateRange(undefined);
    }
  }, [editSalonId, selectedSalon]);

  const handleUpdateSalon = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!editSalonId || !selectedSalon) return;
    
    const formData = new FormData(e.currentTarget);
    const name = formData.get('salon-name') as string;
    const address = formData.get('address') as string;
    const city = formData.get('city') as string;
    const dailyRateStr = formData.get('price') as string;
    const weeklyRateStr = formData.get('weekly-price') as string;
    const hourlyRateStr = formData.get('hourly-price') as string;
    const openHourStr = formData.get('open-hour') as string;
    const closeHourStr = formData.get('close-hour') as string;
    const spacesStr = formData.get('chairs') as string;
    const description = formData.get('description') as string;
    const hasAvailabilityValue = formData.get('has-availability') === 'on';
    
    if (!name || !address || !city || !dailyRateStr || !description) {
      toast({
        title: "Missing information",
        description: "Please fill out all required fields",
        variant: "destructive",
      });
      return;
    }
    
    const hourlyRate = hourlyRateStr ? parseFloat(hourlyRateStr) : null;
    const openHour = openHourStr ? parseInt(openHourStr, 10) : null;
    const closeHour = closeHourStr ? parseInt(closeHourStr, 10) : null;
    if (hourlyRate || openHour !== null || closeHour !== null) {
      if (!hourlyRate || openHour === null || closeHour === null || openHour >= closeHour) {
        toast({
          title: "Check the hourly settings",
          description: "Enter a rate per hour and an opening hour before the closing hour, or clear all three",
          variant: "destructive",
        });
        return;
      }
    }

    if (hasAvailabilityValue && (!editDateRange?.from || !editDateRange?.to)) {
      toast({
        title: "Date range required",
        description: "Please select availability dates for your salon",
        variant: "destructive",
      });
      return;
    }
    
    setIsUpdating(true);
    
    try {
      const dailyRate = parseFloat(dailyRateStr);
      const spaces = parseInt(spacesStr, 10);
      
      let availabilityDateFrom = null;
      let availabilityDateTo = null;
      
      if (hasAvailabilityValue && editDateRange?.from) {
        const { from, to } = convertDateRangeForStorage(editDateRange);
        availabilityDateFrom = from;
        availabilityDateTo = to;
      }
      
      const { data: updatedSalon, error } = await updateSalon(editSalonId, {
        name,
        address,
        city,
        dailyRate, // This is correct - matches SalonFormValues interface
        weeklyRate: weeklyRateStr ? parseFloat(weeklyRateStr) : null,
        hourlyRate,
        openHour,
        closeHour,
        spaces,
        description,
        amenities: editAmenities,
        availability_date_from: availabilityDateFrom,
        availability_date_to: availabilityDateTo,
      });
      
      if (error) {
        throw error;
      }
      
      setSalonListings(prev => prev.map(salon => 
        salon.id === editSalonId ? { ...salon, ...updatedSalon } : salon
      ));
      
      toast({
        title: "Salon updated",
        description: "Your changes have been saved successfully",
      });
      
      setEditSalonId(null);
    } catch (err: any) {
      console.error("Error updating salon:", err);
      toast({
        title: "Update failed",
        description: err.message || "Failed to update salon information",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header handleSignOut={handleSignOut} fullName={profile?.full_name} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <Button 
            variant="ghost" 
            className="mb-4" 
            onClick={() => navigate("/salon-owner")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to dashboard
          </Button>
          
          <div className="my-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-medium">Your listings</h1>
              <Button className="bg-accent hover:bg-accent/90" asChild>
                <Link to="/list-salon">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add listing
                </Link>
              </Button>
            </div>
            
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
              </div>
            ) : salonListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {salonListings.map(salon => (
                  <Card key={salon.id}>
                    <CardHeader className="border-b">
                      <CardTitle className="text-lg font-medium">
                        {salon.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <p className="text-muted-foreground">{salon.address}, {salon.city}</p>
                      <div className="mt-4 flex justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Day rate</p>
                          <p className="font-medium">£{(salon.daily_rate / 100).toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Available</p>
                          <p className="font-medium">
                            {salon.availability_date_from && salon.availability_date_to ? (
                              `${new Date(salon.availability_date_from).toLocaleDateString()} - ${new Date(salon.availability_date_to).toLocaleDateString()}`
                            ) : (
                              "No dates specified"
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="mt-6 flex justify-end gap-3">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setEditSalonId(salon.id)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm"
                          onClick={() => setViewSalonId(salon.id)}
                        >
                          View details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-6 text-center">
                <p className="text-muted-foreground mb-4">You haven't added any salon listings yet.</p>
                <Button className="mx-auto bg-accent hover:bg-accent/90" asChild>
                  <Link to="/list-salon">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create your first listing
                  </Link>
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Dialog open={viewSalonId !== null} onOpenChange={() => setViewSalonId(null)}>
        <DialogContent className="sm:max-w-[600px]">
          {selectedSalon && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl flex items-center gap-2">
                  <Building className="h-5 w-5" /> 
                  {selectedSalon.name}
                </DialogTitle>
                <DialogDescription className="flex items-center text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-1" />
                  {selectedSalon.address}, {selectedSalon.city}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4 py-2">
                  <div>
                    <p className="text-sm font-medium">Day rate</p>
                    <div className="flex items-center mt-1">
                      <PoundSterling className="h-4 w-4 text-muted-foreground mr-1" />
                      <span>£{(selectedSalon.daily_rate / 100).toFixed(2)}</span>
                    </div>
                    {selectedSalon.weekly_rate ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        £{(selectedSalon.weekly_rate / 100).toFixed(2)} for each 7 days
                      </p>
                    ) : null}
                    {selectedSalon.hourly_rate ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        £{(selectedSalon.hourly_rate / 100).toFixed(2)} an hour, {hourLabel(selectedSalon.open_hour!)} to {hourLabel(selectedSalon.close_hour!)}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-sm font-medium">Available dates</p>
                    <div className="flex items-center mt-1">
                      <Calendar className="h-4 w-4 text-muted-foreground mr-1" />
                      <span>
                        {selectedSalon.availability_date_from && selectedSalon.availability_date_to ? (
                          `${new Date(selectedSalon.availability_date_from).toLocaleDateString()} - ${new Date(selectedSalon.availability_date_to).toLocaleDateString()}`
                        ) : (
                          "No dates specified"
                        )}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Chairs</p>
                    <div className="flex items-center mt-1">
                      <Users className="h-4 w-4 text-muted-foreground mr-1" />
                      <span>{selectedSalon.spaces}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium mb-2">Description</p>
                  <p className="text-sm text-muted-foreground">{selectedSalon.description}</p>
                </div>
                
                <ReviewReplies salonId={selectedSalon.id} />

                {selectedSalon.amenities && selectedSalon.amenities.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">What's included</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedSalon.amenities.map(amenityLabel).join(", ")}
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-sm font-medium mb-2">Photos</h4>
                  {selectedSalon.photos && selectedSalon.photos.length > 0 ? (
                    <Carousel className="w-full">
                      <CarouselContent>
                        {selectedSalon.photos.map((photo, index) => (
                          <CarouselItem key={photo.id}>
                            <div className="h-48 bg-muted rounded-md overflow-hidden">
                              <img 
                                src={photo.url} 
                                alt={`Salon ${index + 1}`} 
                                className="h-full w-full object-cover" 
                              />
                            </div>
                          </CarouselItem>
                        ))}
                      </CarouselContent>
                      <div className="flex items-center justify-center py-2">
                        <CarouselPrevious className="static transform-none mx-2" />
                        <CarouselNext className="static transform-none mx-2" />
                      </div>
                    </Carousel>
                  ) : (
                    <div className="h-48 bg-muted rounded-md flex items-center justify-center">
                      <Camera className="h-8 w-8 text-muted-foreground" />
                      <span className="ml-2 text-muted-foreground">No photos available</span>
                    </div>
                  )}
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-2">Booking Summary</h4>
                  <div className="border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Time Period</TableHead>
                          <TableHead className="text-right">Bookings</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell>This Month</TableCell>
                          <TableCell className="text-right">0</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Last 3 Months</TableCell>
                          <TableCell className="text-right">0</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
              
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setViewSalonId(null);
                    setEditSalonId(selectedSalon.id);
                  }}
                >
                  Edit Salon
                </Button>
                <Button onClick={() => setViewSalonId(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={editSalonId !== null} onOpenChange={() => setEditSalonId(null)}>
        <DialogContent className="sm:max-w-[600px]">
          {selectedSalon && (
            <>
              <DialogHeader>
                <DialogTitle>Edit Salon</DialogTitle>
                <DialogDescription>
                  Update the details for {selectedSalon.name}
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleUpdateSalon} className="space-y-4 py-4">
                <div>
                  <Label htmlFor="salon-name">Salon Name</Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input 
                      id="salon-name" 
                      name="salon-name"
                      placeholder="Enter your salon name" 
                      className="pl-10"
                      defaultValue={selectedSalon.name}
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="address">Address</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input 
                        id="address" 
                        name="address"
                        placeholder="Street address" 
                        className="pl-10"
                        defaultValue={selectedSalon.address}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input 
                      id="city" 
                      name="city"
                      placeholder="City" 
                      defaultValue={selectedSalon.city}
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Daily Rate (£)</Label>
                    <div className="relative">
                      <PoundSterling className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input 
                        id="price" 
                        name="price"
                        type="number" 
                        step="0.01"
                        placeholder="0.00" 
                        className="pl-10"
                        defaultValue={(selectedSalon.daily_rate / 100).toFixed(2)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="weekly-price">Weekly rate (£, optional)</Label>
                    <div className="relative">
                      <PoundSterling className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="weekly-price"
                        name="weekly-price"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="0.00"
                        className="pl-10"
                        defaultValue={selectedSalon.weekly_rate ? (selectedSalon.weekly_rate / 100).toFixed(2) : ""}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label htmlFor="has-availability" className="cursor-pointer">Availability Dates</Label>
                      <div className="flex items-center space-x-2">
                        <Switch 
                          id="has-availability" 
                          name="has-availability"
                          checked={hasAvailability}
                          onCheckedChange={setHasAvailability}
                        />
                        <span className="text-sm text-muted-foreground">
                          {hasAvailability ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                    {hasAvailability && (
                      <DateRangePicker 
                        dateRange={editDateRange}
                        onDateRangeChange={setEditDateRange}
                      />
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="chairs">Chairs Available</Label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input 
                        id="chairs" 
                        name="chairs"
                        type="number" 
                        min="1"
                        placeholder="Number of chairs/spaces" 
                        className="pl-10"
                        defaultValue={selectedSalon.spaces}
                        required
                      />
                    </div>
                  </div>
                </div>
                
                <div className="rounded-lg border p-3 space-y-3">
                  <p className="text-sm font-medium">Hourly bookings (optional)</p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="hourly-price">Rate per hour (£)</Label>
                      <Input
                        id="hourly-price"
                        name="hourly-price"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="0.00"
                        defaultValue={selectedSalon.hourly_rate ? (selectedSalon.hourly_rate / 100).toFixed(2) : ""}
                      />
                    </div>
                    <div>
                      <Label htmlFor="open-hour">Opens</Label>
                      <select
                        id="open-hour"
                        name="open-hour"
                        defaultValue={selectedSalon.open_hour ?? ""}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">-</option>
                        {Array.from({ length: 24 }, (_, hour) => (
                          <option key={hour} value={hour}>{hourLabel(hour)}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="close-hour">Closes</Label>
                      <select
                        id="close-hour"
                        name="close-hour"
                        defaultValue={selectedSalon.close_hour ?? ""}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">-</option>
                        {Array.from({ length: 24 }, (_, index) => index + 1).map((hour) => (
                          <option key={hour} value={hour}>{hourLabel(hour)}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <div className="relative">
                    <Info className="absolute left-3 top-3 text-muted-foreground h-4 w-4" />
                    <Textarea 
                      id="description" 
                      name="description"
                      placeholder="Describe your salon space, amenities, and what makes it special..." 
                      className="pl-10 min-h-[120px]"
                      defaultValue={selectedSalon.description}
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <Label>What's included</Label>
                  <div className="mt-2">
                    <AmenityPicker value={editAmenities} onChange={setEditAmenities} />
                  </div>
                </div>

                <div>
                  <Label>Photos</Label>
                  <div className="mt-2 border-2 border-dashed border-muted rounded-lg p-6 text-center">
                    <Camera className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                    <div className="text-sm text-muted-foreground mb-2">
                      Drag and drop photos here, or click to select files
                    </div>
                    <Button type="button" variant="outline" size="sm">
                      Upload Photos
                    </Button>
                  </div>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" type="button" onClick={() => setEditSalonId(null)} disabled={isUpdating}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isUpdating}>
                    {isUpdating ? "Saving..." : "Save Changes"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
