
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/hairdresser/Header";
import EditProfileForm from "@/components/hairdresser/EditProfileForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import DocumentsCard from "@/components/DocumentsCard";
import ErrorState from "@/components/shared/ErrorState";
import LoadingState from "@/components/shared/LoadingState";

export default function EditProfilePage() {
  const { profile, signOut, loading } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleProfileUpdated = () => {
    navigate("/hairdresser-dashboard");
  };

  const handleCancel = () => {
    navigate("/hairdresser-dashboard");
  };

  if (loading) {
    return <LoadingState />;
  }

  if (!profile) {
    return <ErrorState message="Unable to load your profile. Please try logging in again." />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header handleSignOut={handleSignOut} fullName={profile?.full_name} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="font-medium">Edit profile</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </CardHeader>
            <CardContent>
              <EditProfileForm 
                profile={profile} 
                onSuccess={handleProfileUpdated} 
                onCancel={handleCancel} 
              />
            </CardContent>
          </Card>
          <DocumentsCard
            source="hairdresser"
            ownerId={profile.id}
            kinds={[
              { id: "insurance", label: "Insurance" },
              { id: "qualification", label: "Qualification" },
            ]}
            title="Insurance and qualifications"
            description="Salon owners you book with can see these. Beauty Connect does not check them."
          />
        </div>
      </div>
    </div>
  );
}
