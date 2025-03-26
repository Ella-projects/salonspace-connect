
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";

export default function SalonOwnerDashboard() {
  const { profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Check if user is a salon owner
    if (!loading && profile && profile.role !== "salon_owner") {
      navigate("/dashboard");
    }
  }, [profile, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // Show welcome toast when dashboard loads
  useEffect(() => {
    if (profile && !loading) {
      toast({
        title: "Welcome to your dashboard",
        description: `Hello, ${profile.full_name || "Salon Owner"}!`,
      });
    }
  }, [profile, loading, toast]);

  if (loading) {
    return <LoadingState message="Loading your salon dashboard..." />;
  }

  if (!profile) {
    return <ErrorState />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/10">
      {/* Header */}
      <div className="sticky top-0 z-30 w-full border-b backdrop-blur-sm bg-background/90">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-lg">HairSpace</span>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={handleSignOut} 
                className="px-4 py-2 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground text-sm"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome section */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-accent/10 to-background p-6 rounded-xl">
              <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {profile.full_name || "Salon Owner"}!</h1>
              <p className="text-muted-foreground mt-1">
                Manage your salon listings and bookings
              </p>
            </div>
          </div>

          {/* Main content */}
          <div className="bg-card rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Your Salon Dashboard</h2>
            <p className="text-muted-foreground">
              This is your simplified salon owner dashboard. You can manage your business from here.
            </p>
            
            <div className="mt-6 space-y-2">
              <div className="p-4 bg-accent/5 rounded-lg">
                <h3 className="font-medium">Quick Stats</h3>
                <p className="text-sm text-muted-foreground">You have 12 active listings and 8 upcoming bookings.</p>
              </div>
              
              <div className="p-4 bg-accent/5 rounded-lg">
                <h3 className="font-medium">Recent Revenue</h3>
                <p className="text-sm text-muted-foreground">Current monthly revenue: $1,240</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
