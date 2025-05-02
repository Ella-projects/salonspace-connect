
import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Import salon owner components
import Header from "@/components/salon-owner/Header";
import ManageSalonCard from "@/components/salon-owner/ManageSalonCard";
import MessagingPanel from "@/components/messaging/MessagingPanel";
import PaymentDetailsCard from "@/components/salon-owner/PaymentDetailsCard";
import PaymentDashboard from "@/components/salon-owner/PaymentDashboard";
import StatisticsCards from "@/components/salon-owner/StatisticsCards";

export default function SalonOwnerDashboard() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("salons");

  // Parse URL query parameters to check for tab parameter
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get("tab");
    if (tabParam && ["salons", "payments", "messages"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [location]);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out successfully",
        description: "You have been signed out of your account",
      });
      navigate("/");
    } catch (error) {
      console.error("Sign out error:", error);
      toast({
        title: "Sign out failed",
        description: "There was a problem signing you out. Please try again.",
        variant: "destructive",
      });
    }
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
          {/* Main content with tabs */}
          <div className="my-6">
            <h1 className="text-2xl font-bold mb-2">Welcome, {profile?.full_name}</h1>
            <p className="text-muted-foreground mb-4">Manage your salon listings and bookings</p>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="salons">Salons</TabsTrigger>
                <TabsTrigger value="payments">Payments</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
              </TabsList>
              
              <TabsContent value="salons" className="mt-0">
                <StatisticsCards />
                <ManageSalonCard />
              </TabsContent>
              
              <TabsContent value="payments" className="mt-0">
                <div className="grid grid-cols-1 gap-6">
                  <PaymentDashboard />
                  <PaymentDetailsCard />
                </div>
              </TabsContent>
              
              <TabsContent value="messages" className="mt-0">
                <MessagingPanel />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
