
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import LoadingState from "@/components/shared/LoadingState";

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

  return <LoadingState message="Redirecting to your dashboard..." />;
}
