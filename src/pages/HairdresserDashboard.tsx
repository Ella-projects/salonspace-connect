
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

// Import refactored components
import Header from "@/components/hairdresser/Header";
import WelcomeSection from "@/components/hairdresser/WelcomeSection";
import StatisticsCards from "@/components/hairdresser/StatisticsCards";
import SalonSpaces from "@/components/hairdresser/SalonSpaces";
import UpcomingBookings from "@/components/hairdresser/UpcomingBookings";
import RecentActivity from "@/components/hairdresser/RecentActivity";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";

export default function HairdresserDashboard() {
  const { profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    console.log("HairdresserDashboard loaded with profile:", profile);
    // Verify user is a hairdresser
    if (!loading && profile && profile.role !== "hairdresser") {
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
        description: `Hello, ${profile.full_name || "Hairdresser"}!`,
      });
    }
  }, [profile, loading, toast]);

  if (loading) {
    return <LoadingState />;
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
            {/* Salon Spaces Card */}
            <SalonSpaces />
            
            {/* Sidebar cards */}
            <UpcomingBookings />
            <RecentActivity />
          </div>
        </div>
      </div>
    </div>
  );
}
