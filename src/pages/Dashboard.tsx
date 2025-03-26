
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import ErrorState from "@/components/shared/ErrorState";

export default function Dashboard() {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!loading && profile) {
      // Redirect based on user role
      if (profile.role === "salon_owner") {
        navigate("/salon-owner");
      } else if (profile.role === "hairdresser") {
        navigate("/hairdresser");
      }
    }
  }, [profile, loading, navigate]);

  // If no profile after loading is done, show error
  if (!loading && !profile) {
    return <ErrorState message="Please log in to access your dashboard" />;
  }

  // Simple message while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-lg font-medium">Redirecting to your dashboard...</p>
    </div>
  );
}
