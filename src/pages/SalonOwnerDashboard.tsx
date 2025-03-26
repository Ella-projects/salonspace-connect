
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";
import { Building, LogOut } from "lucide-react";

export default function SalonOwnerDashboard() {
  const { profile, signOut, loading, session } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    console.log("SalonOwnerDashboard - Auth state:", { 
      loading, 
      hasProfile: !!profile, 
      profileRole: profile?.role,
      hasSession: !!session
    });
    
    // Only redirect if we're not loading and have determined the user shouldn't be here
    if (!loading && profile && profile.role !== "salon_owner") {
      console.log("Redirecting non-salon owner to dashboard");
      navigate("/dashboard");
    }
  }, [profile, loading, navigate, session]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // If we've finished loading but don't have a profile, show error
  if (!loading && !profile) {
    return <ErrorState message="Unable to load your profile. Please try logging in again." />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header with sign out only */}
      <div className="sticky top-0 z-30 w-full border-b backdrop-blur-sm bg-background/90">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-accent" />
              <span className="font-semibold text-lg">HairSpace</span>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={handleSignOut} 
                className="px-4 py-2 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground text-sm flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Empty dashboard with development message */}
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-muted-foreground">Dashboard in development</h1>
          <p className="text-lg text-muted-foreground mt-2">Welcome, {profile?.full_name || "Salon Owner"}</p>
        </div>
      </div>
    </div>
  );
}
