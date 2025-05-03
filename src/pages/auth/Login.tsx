
import React from "react";
import LoginForm from "@/components/auth/LoginForm";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { session } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-gradient-to-b from-background to-secondary/20">
      <Link to="/" className="mb-8 text-xl font-display font-semibold tracking-tighter">
        Beauty Connect
      </Link>
      <div className="w-full max-w-md bg-card shadow-lg rounded-lg overflow-hidden border border-border/50">
        <LoginForm />
      </div>
    </div>
  );
}
