
import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LoadingState from "@/components/shared/LoadingState";

// Import hairdresser components
import Header from "@/components/hairdresser/Header";
import SalonSpaces from "@/components/hairdresser/SalonSpaces";
import AlertsCard from "@/components/hairdresser/AlertsCard";
import MessagingPanel from "@/components/messaging/MessagingPanel";

export default function HairdresserDashboard() {
  const { profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("spaces");

  useEffect(() => {
    // If no user is logged in, redirect to login
    if (!loading && !profile) {
      navigate("/auth/login");
    }
  }, [loading, profile, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // Show loading while checking auth
  if (loading) {
    return <LoadingState />;
  }

  // If no profile, show error
  if (!profile) {
    return <ErrorState message="Please log in to access this page" />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header handleSignOut={handleSignOut} fullName={profile?.full_name} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Main content with tabs */}
          <div className="my-6">
            <h1 className="text-2xl font-medium mb-1">Hairdresser dashboard</h1>
            <p className="text-muted-foreground mb-4">Bookings and messages</p>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="spaces">Bookings</TabsTrigger>
                <TabsTrigger value="alerts">Alerts</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
              </TabsList>
              
              <TabsContent value="spaces" className="mt-0">
                <SalonSpaces />
              </TabsContent>
              
              <TabsContent value="alerts" className="mt-0">
                <AlertsCard userId={profile.id} />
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
