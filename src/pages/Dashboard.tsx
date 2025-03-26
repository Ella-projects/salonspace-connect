
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import ErrorState from "@/components/shared/ErrorState";

export default function Dashboard() {
  const { profile, session } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (session && profile) {
      console.log("Dashboard: Redirecting based on user role:", profile.role);
      // Redirect based on user role
      if (profile.role === "salon_owner") {
        navigate("/salon-owner", { replace: true });
      } else if (profile.role === "hairdresser") {
        navigate("/hairdresser", { replace: true });
      }
    }
  }, [profile, session, navigate]);

  // If no profile after loading is done, show error
  if (!session) {
    return <ErrorState message="Please log in to access your dashboard" />;
  }

  // Simple message while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-lg font-medium">Redirecting to your dashboard...</p>
    </div>
  );
}
