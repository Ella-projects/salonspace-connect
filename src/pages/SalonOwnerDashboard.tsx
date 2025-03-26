
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

// Import refactored components
import Header from "@/components/salon-owner/Header";
import WelcomeSection from "@/components/salon-owner/WelcomeSection";
import StatisticsCards from "@/components/salon-owner/StatisticsCards";
import ManageSalonCard from "@/components/salon-owner/ManageSalonCard";
import RevenueCard from "@/components/salon-owner/RevenueCard";
import TopHairdressersCard from "@/components/salon-owner/TopHairdressersCard";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";

export default function SalonOwnerDashboard() {
  const { profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    console.log("SalonOwnerDashboard loaded with profile:", profile);
    // Verify user is a salon owner
    if (!loading && profile && profile.role !== "salon_owner") {
      navigate("/dashboard");
    }
  }, [profile, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // Display a toast notification when dashboard loads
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
      <Header handleSignOut={handleSignOut} fullName={profile.full_name} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome section */}
          <WelcomeSection fullName={profile.full_name} />

          {/* Statistics */}
          <StatisticsCards />

          {/* Main content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Manage Salon Card */}
            <ManageSalonCard />
            
            {/* Sidebar cards */}
            <RevenueCard />
            <TopHairdressersCard />
          </div>
        </div>
      </div>
    </div>
  );
}
