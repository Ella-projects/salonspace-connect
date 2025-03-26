
import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";

// Import salon owner components
import Header from "@/components/salon-owner/Header";
import ManageSalonCard from "@/components/salon-owner/ManageSalonCard";

export default function SalonOwnerDashboard() {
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/10">
      {/* Header */}
      <Header handleSignOut={handleSignOut} fullName={profile?.full_name} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Main content - only the Manage Salon card */}
          <div className="my-6">
            <h1 className="text-2xl font-bold mb-2">Welcome, {profile?.full_name}</h1>
            <p className="text-muted-foreground mb-8">Manage your salon listings and bookings</p>
            <ManageSalonCard />
          </div>
        </div>
      </div>
    </div>
  );
}
