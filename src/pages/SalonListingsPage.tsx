
import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";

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
import { ArrowLeft, Building, CheckCircle, MapPin, PlusCircle, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function SalonListingsPage() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [viewSalonId, setViewSalonId] = useState<string | null>(null);
  const [editSalonId, setEditSalonId] = useState<string | null>(null);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // If no profile, show error
  if (!profile) {
    return <ErrorState message="Unable to load your profile. Please try logging in again." />;
  }

  // Mock salon listings data
  const salonListings = [
    {
      id: "s1",
      name: "Downtown Hair Studio",
      location: "123 Main St, Downtown",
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
      location: "456 Fashion Ave, Midtown",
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
                      <p className="text-muted-foreground">{salon.location}</p>
                      <div className="mt-4 flex justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Spaces</p>
                          <p className="font-medium">{salon.spaces}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Bookings this month</p>
                          <p className="font-medium">{salon.bookingsThisMonth}</p>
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
              {selectedSalon?.location}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4 py-2">
              <div>
                <p className="text-sm font-medium">Status</p>
                <div className="flex items-center mt-1">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                  <span className="capitalize">{selectedSalon?.status}</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">Rating</p>
                <p className="mt-1">{selectedSalon?.rating} / 5.0</p>
              </div>
              <div>
                <p className="text-sm font-medium">Rental Spaces</p>
                <p className="mt-1">{selectedSalon?.spaces} Available</p>
              </div>
              <div>
                <p className="text-sm font-medium">Hairdressers</p>
                <div className="flex items-center mt-1">
                  <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                  <span>{selectedSalon?.hairdressers} Active</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium mb-2">Services Offered</h4>
              <div className="flex flex-wrap gap-2">
                {selectedSalon?.services.map((service, index) => (
                  <span 
                    key={index} 
                    className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-xs"
                  >
                    {service}
                  </span>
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
                      <TableCell className="text-right">{selectedSalon?.bookingsThisMonth * 3}</TableCell>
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

      {/* Edit Salon Dialog */}
      <Dialog open={editSalonId !== null} onOpenChange={() => setEditSalonId(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Salon</DialogTitle>
            <DialogDescription>
              Update the details for {selectedSalon?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 gap-2">
              <p className="text-sm font-medium">Salon Name</p>
              <input 
                type="text" 
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                defaultValue={selectedSalon?.name} 
              />
            </div>
            
            <div className="grid grid-cols-1 gap-2">
              <p className="text-sm font-medium">Location</p>
              <input 
                type="text" 
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                defaultValue={selectedSalon?.location} 
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <p className="text-sm font-medium">Available Spaces</p>
                <input 
                  type="number" 
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  defaultValue={selectedSalon?.spaces} 
                  min="0"
                />
              </div>
              <div className="grid gap-2">
                <p className="text-sm font-medium">Status</p>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="active" selected={selectedSalon?.status === "active"}>Active</option>
                  <option value="inactive" selected={selectedSalon?.status === "inactive"}>Inactive</option>
                  <option value="pending" selected={selectedSalon?.status === "pending"}>Pending</option>
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-2">
              <p className="text-sm font-medium">Services (comma separated)</p>
              <input 
                type="text" 
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                defaultValue={selectedSalon?.services.join(", ")} 
              />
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
