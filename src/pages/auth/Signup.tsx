
import React from "react";
import SignUpForm from "@/components/auth/SignUpForm";
import { Link } from "react-router-dom";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-background">
      <Link to="/" className="mb-8 text-xl font-display font-medium">
        Beauty Connect
      </Link>
      <div className="w-full max-w-md bg-card rounded-lg overflow-hidden border border-border/50">
        <SignUpForm />
      </div>
    </div>
  );
}
