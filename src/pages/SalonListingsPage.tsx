
import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";
import { DateRange } from "react-day-picker";

// Import salon owner components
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
import { ArrowLeft, Building, Calendar, Camera, CheckCircle, DollarSign, Info, MapPin, PlusCircle, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { DateRangePicker } from "@/components/DateRangePicker";

export default function SalonListingsPage() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [viewSalonId, setViewSalonId] = useState<string | null>(null);
  const [editSalonId, setEditSalonId] = useState<string | null>(null);
  const [editDateRange, setEditDateRange] = useState<DateRange | undefined>();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // If no profile, show error
  if (!profile) {
    return <ErrorState message="Unable to load your profile. Please try logging in again." />;
  }

  // Mock salon listings data with updated fields to match ListSalonPage
  const salonListings = [
    {
      id: "s1",
      name: "Downtown Hair Studio",
      address: "123 Main St",
      city: "Downtown",
      dailyRate: 75,
      availabilityDateFrom: "2025-05-15",
      availabilityDateTo: "2025-06-15",
      description: "A modern salon in the heart of downtown with high-end equipment and a beautiful atmosphere. Perfect for experienced stylists looking for a premium location.",
      photos: ["salon1.jpg", "salon2.jpg"],
      spaces: 3,
      bookingsThisMonth: 24,
      rating: 4.7,
      status: "active",
      services: ["Haircut", "Coloring", "Styling"],
      hairdressers: 5,
      createdAt: "2023-10-15"
    },
    {
      id: "s2",
      name: "Modern Cuts & Style",
      address: "456 Fashion Ave",
      city: "Midtown", 
      dailyRate: 65,
      availabilityDateFrom: "2025-04-20",
      availabilityDateTo: "2025-05-20",
      description: "Spacious and well-lit salon with modern amenities. Recently renovated with new styling stations and equipment. Great location with high foot traffic.",
      photos: ["salon3.jpg", "salon4.jpg"],
      spaces: 5,
      bookingsThisMonth: 36,
      rating: 4.5,
      status: "active",
      services: ["Haircut", "Styling", "Facial", "Manicure"],
      hairdressers: 8,
      createdAt: "2023-12-05"
    },
  ];
  
  // Find the selected salon for viewing or editing
  const selectedSalon = salonListings.find(salon => 
    salon.id === viewSalonId || salon.id === editSalonId
  );

  // Clear edit date range when dialog opens to allow new selections
  React.useEffect(() => {
    if (editSalonId) {
      setEditDateRange(undefined);
    }
  }, [editSalonId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/10">
      {/* Header */}
      <Header handleSignOut={handleSignOut} fullName={profile?.full_name} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Back button */}
          <Button 
            variant="ghost" 
            className="mb-4" 
            onClick={() => navigate("/salon-owner")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          
          {/* Main content */}
          <div className="my-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold">Your Salon Listings</h1>
              <Button className="bg-accent hover:bg-accent/90" asChild>
                <Link to="/list-salon">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New Listing
                </Link>
              </Button>
            </div>
            
            {salonListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {salonListings.map(salon => (
                  <Card key={salon.id} className="animate-fade-in">
                    <CardHeader className="bg-accent/5 pb-6">
                      <CardTitle className="flex items-center gap-2">
                        <Building className="h-5 w-5" />
                        {salon.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <p className="text-muted-foreground">{salon.address}, {salon.city}</p>
                      <div className="mt-4 flex justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Daily Rate</p>
                          <p className="font-medium">${salon.dailyRate}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Available From-To</p>
                          <p className="font-medium">
                            {new Date(salon.availabilityDateFrom).toLocaleDateString()} - {new Date(salon.availabilityDateTo).toLocaleDateString()}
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
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="animate-fade-in p-6 text-center">
                <p className="text-muted-foreground mb-4">You haven't added any salon listings yet.</p>
                <Button className="mx-auto bg-accent hover:bg-accent/90" asChild>
                  <Link to="/list-salon">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Your First Listing
                  </Link>
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* View Salon Details Dialog */}
      <Dialog open={viewSalonId !== null} onOpenChange={() => setViewSalonId(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Building className="h-5 w-5" /> 
              {selectedSalon?.name}
            </DialogTitle>
            <DialogDescription className="flex items-center text-muted-foreground">
              <MapPin className="h-4 w-4 mr-1" />
              {selectedSalon?.address}, {selectedSalon?.city}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4 py-2">
              <div>
                <p className="text-sm font-medium">Daily Rate</p>
                <div className="flex items-center mt-1">
                  <DollarSign className="h-4 w-4 text-muted-foreground mr-1" />
                  <span>${selectedSalon?.dailyRate}</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">Available Dates</p>
                <div className="flex items-center mt-1">
                  <Calendar className="h-4 w-4 text-muted-foreground mr-1" />
                  <span>
                    {selectedSalon?.availabilityDateFrom && new Date(selectedSalon.availabilityDateFrom).toLocaleDateString()} - {selectedSalon?.availabilityDateTo && new Date(selectedSalon.availabilityDateTo).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">Status</p>
                <div className="flex items-center mt-1">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                  <span className="capitalize">{selectedSalon?.status}</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">Chair Spaces</p>
                <div className="flex items-center mt-1">
                  <Users className="h-4 w-4 text-muted-foreground mr-1" />
                  <span>{selectedSalon?.spaces}</span>
                </div>
              </div>
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Description</p>
              <p className="text-sm text-muted-foreground">{selectedSalon?.description}</p>
            </div>
            
            <div>
              <h4 className="text-sm font-medium mb-2">Photos</h4>
              <div className="grid grid-cols-2 gap-2">
                {selectedSalon?.photos.map((photo, index) => (
                  <div 
                    key={index}
                    className="h-24 bg-muted rounded-md flex items-center justify-center"
                  >
                    <Camera className="h-8 w-8 text-muted-foreground" />
                  </div>
                ))}
              </div>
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
                      <TableCell className="text-right">{selectedSalon?.bookingsThisMonth}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Last 3 Months</TableCell>
                      <TableCell className="text-right">{selectedSalon?.bookingsThisMonth ? selectedSalon.bookingsThisMonth * 3 : 0}</TableCell>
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
                setEditSalonId(selectedSalon?.id || null);
              }}
            >
              Edit Salon
            </Button>
            <Button onClick={() => setViewSalonId(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Salon Dialog - Updated to match ListSalonPage form */}
      <Dialog open={editSalonId !== null} onOpenChange={() => setEditSalonId(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Salon</DialogTitle>
            <DialogDescription>
              Update the details for {selectedSalon?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div>
              <Label htmlFor="salon-name">Salon Name</Label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input 
                  id="salon-name" 
                  placeholder="Enter your salon name" 
                  className="pl-10"
                  defaultValue={selectedSalon?.name}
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
                    placeholder="Street address" 
                    className="pl-10"
                    defaultValue={selectedSalon?.address}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="city">City</Label>
                <Input 
                  id="city" 
                  placeholder="City" 
                  defaultValue={selectedSalon?.city}
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Daily Rate ($)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input 
                    id="price" 
                    type="number" 
                    placeholder="0.00" 
                    className="pl-10"
                    defaultValue={selectedSalon?.dailyRate}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="availability">Availability Dates</Label>
                <DateRangePicker 
                  dateRange={editDateRange}
                  onDateRangeChange={setEditDateRange}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="chairs">Chair Spaces Available</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input 
                    id="chairs" 
                    type="number" 
                    min="1"
                    placeholder="Number of chairs/spaces" 
                    className="pl-10"
                    defaultValue={selectedSalon?.spaces}
                    required
                  />
                </div>
              </div>
            </div>
            
            <div>
              <Label htmlFor="description">Description</Label>
              <div className="relative">
                <Info className="absolute left-3 top-3 text-muted-foreground h-4 w-4" />
                <Textarea 
                  id="description" 
                  placeholder="Describe your salon space, amenities, and what makes it special..." 
                  className="pl-10 min-h-[120px]"
                  defaultValue={selectedSalon?.description}
                  required
                />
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
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditSalonId(null)}>Cancel</Button>
            <Button onClick={() => {
              setEditSalonId(null);
              toast({
                title: "Salon updated",
                description: "Your changes have been saved successfully.",
              });
            }}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
