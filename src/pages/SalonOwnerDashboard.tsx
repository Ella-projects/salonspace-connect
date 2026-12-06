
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
import DocumentsCard from "@/components/DocumentsCard";
import PaymentDetailsCard from "@/components/salon-owner/PaymentDetailsCard";
import PaymentDashboard from "@/components/salon-owner/PaymentDashboard";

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header handleSignOut={handleSignOut} fullName={profile?.full_name} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Main content with tabs */}
          <div className="my-6">
            <h1 className="text-2xl font-medium mb-1">Salon dashboard</h1>
            <p className="text-muted-foreground mb-4">Listings, bookings and messages</p>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="salons">Salons</TabsTrigger>
                <TabsTrigger value="payments">Payments</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
              </TabsList>
              
              <TabsContent value="salons" className="mt-0">
                <ManageSalonCard />
              </TabsContent>
              
              <TabsContent value="payments" className="mt-0">
                <div className="grid grid-cols-1 gap-6">
                  <PaymentDetailsCard />
                </div>
              </TabsContent>
              
              <TabsContent value="documents" className="mt-0">
                {profile && (
                  <DocumentsCard
                    source="salon"
                    ownerId={profile.id}
                    kinds={[
                      { id: "public_liability", label: "Public liability insurance" },
                      { id: "permission_to_let", label: "Permission to let the space" },
                    ]}
                    title="Salon documents"
                    description="Hairdressers can see that you have uploaded these before they book, and open the files once they have. Beauty Connect does not check them."
                  />
                )}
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
