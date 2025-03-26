
import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";

// Import salon owner components
import Header from "@/components/salon-owner/Header";
import WelcomeSection from "@/components/salon-owner/WelcomeSection";
import StatisticsCards from "@/components/salon-owner/StatisticsCards";
import ManageSalonCard from "@/components/salon-owner/ManageSalonCard";
import RevenueCard from "@/components/salon-owner/RevenueCard";
import TopHairdressersCard from "@/components/salon-owner/TopHairdressersCard";

export default function SalonOwnerDashboard() {
  const { profile, signOut, session } = useAuth();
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
          {/* Welcome section */}
          <WelcomeSection fullName={profile?.full_name} />

          {/* Statistics */}
          <StatisticsCards />

          {/* Main content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Main management card */}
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
