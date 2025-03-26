import React, { useEffect } from "react";
import LoginForm from "@/components/auth/LoginForm";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import LoadingState from "@/components/shared/LoadingState";

export default function LoginPage() {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Only redirect if we have both session and profile, and loading is complete
    if (session && profile && !loading) {
      console.log("Redirecting with profile:", profile);
      // First redirect to dashboard which will then handle role-specific routing
      navigate("/dashboard", { replace: true });
    }
  }, [session, profile, loading, navigate]);

  if (loading) {
    return <LoadingState message="Checking authentication..." />;
  }

  // If already authenticated, show loading while redirect happens
  if (session && profile) {
    return <LoadingState message="Redirecting to dashboard..." />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-gradient-to-b from-background to-secondary/20">
      <Link to="/" className="mb-8 text-xl font-display font-semibold tracking-tighter">
        SalonSpace
      </Link>
      <div className="w-full max-w-md bg-card shadow-lg rounded-lg overflow-hidden border border-border/50">
        <LoginForm />
      </div>
    </div>
  );
}
