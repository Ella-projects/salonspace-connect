import React, { useEffect } from "react";
import LoginForm from "@/components/auth/LoginForm";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { session, loading, signIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (session && !loading) {
      navigate("/dashboard");
    }
  }, [session, loading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signIn("email@example.com", "password"); // Replace with actual email and password from form
      // The useEffect above will handle the redirect once the session is updated
    } catch (error) {
      console.error('Login error:', error);
      // Show error message to user
    }
  };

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
