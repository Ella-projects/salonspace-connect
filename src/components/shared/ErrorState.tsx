
import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface ErrorStateProps {
  message?: string;
}

export default function ErrorState({ message = "Unable to load your profile. Please try again." }: ErrorStateProps) {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="border p-6 rounded-lg">
          <p className="text-lg mb-4">{message}</p>
          <Button onClick={() => navigate("/auth/login")} size="lg" className="w-full">
            Go to log in
          </Button>
        </div>
      </div>
    </div>
  );
}
