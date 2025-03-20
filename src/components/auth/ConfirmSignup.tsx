
import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";

export default function ConfirmSignup() {
  const navigate = useNavigate();
  
  return (
    <div className="max-w-md mx-auto text-center space-y-6 py-12">
      <div className="bg-accent/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
        <Check className="h-10 w-10 text-accent" />
      </div>

      <h1 className="text-3xl font-bold">Check Your Email</h1>
      
      <p className="text-muted-foreground">
        We've sent a confirmation link to your email address. Please click the link to verify your account.
      </p>
      
      <div className="pt-4">
        <Button onClick={() => navigate("/auth/login")} variant="outline" className="mx-auto">
          Go to Login
        </Button>
      </div>
    </div>
  );
}
