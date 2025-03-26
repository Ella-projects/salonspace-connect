
import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface ErrorStateProps {
  message?: string;
}

export default function ErrorState({ message = "Unable to load your profile. Please try again." }: ErrorStateProps) {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-b from-background to-secondary/20">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="bg-red-100 dark:bg-red-900/20 p-4 rounded-lg">
          <p className="text-lg mb-4">{message}</p>
          <Button onClick={() => navigate("/auth/login")} size="lg" className="w-full">
            Go to Login
          </Button>
        </div>
      </div>
    </div>
  );
}
