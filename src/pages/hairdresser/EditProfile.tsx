
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/hairdresser/Header";
import EditProfileForm from "@/components/hairdresser/EditProfileForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/10">
      {/* Header */}
      <Header handleSignOut={handleSignOut} fullName={profile?.full_name} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Edit Profile</CardTitle>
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
        </div>
      </div>
    </div>
  );
}
