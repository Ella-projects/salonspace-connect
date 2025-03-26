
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

  if (loading) {
    return <LoadingState message="Loading your salon dashboard..." />;
  }

  if (!profile) {
    return <ErrorState />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header with sign out only */}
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
      
      {/* Empty dashboard with development message */}
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-muted-foreground">Dashboard in development</h1>
        </div>
      </div>
    </div>
  );
}
