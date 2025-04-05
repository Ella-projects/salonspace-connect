
import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";

// Import salon owner components
import Header from "@/components/salon-owner/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Building, PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function SalonListingsPage() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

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
    },
    {
      id: "s2",
      name: "Modern Cuts & Style",
      location: "456 Fashion Ave, Midtown",
      spaces: 5,
      bookingsThisMonth: 36,
    },
  ];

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
                        <Button variant="outline" size="sm">Edit</Button>
                        <Button variant="default" size="sm">View Details</Button>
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
    </div>
  );
}
