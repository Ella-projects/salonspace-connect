
import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ErrorState from "@/components/shared/ErrorState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Import hairdresser components
import Header from "@/components/hairdresser/Header";
import SalonSpaces from "@/components/hairdresser/SalonSpaces";
import MessagingPanel from "@/components/messaging/MessagingPanel";

export default function HairdresserDashboard() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const location = useLocation();
  
  // Parse the URL query params to check for tab
  const queryParams = new URLSearchParams(location.search);
  const tabParam = queryParams.get("tab");
  
  const [activeTab, setActiveTab] = useState(tabParam === "messages" ? "messages" : "spaces");

  // Update active tab when URL query params change
  useEffect(() => {
    const newTabParam = new URLSearchParams(location.search).get("tab");
    if (newTabParam === "messages") {
      setActiveTab("messages");
    } else {
      setActiveTab("spaces");
    }
  }, [location.search]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    navigate(`/hairdresser${value === "messages" ? "?tab=messages" : ""}`);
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
            <p className="text-muted-foreground mb-4">Find and book your perfect salon space</p>
            
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="spaces">Salon Spaces</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
              </TabsList>
              
              <TabsContent value="spaces" className="mt-0">
                <SalonSpaces />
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
