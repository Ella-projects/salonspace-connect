
import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Check, Mail } from "lucide-react";

export default function ConfirmSignup() {
  const navigate = useNavigate();
  
  return (
    <div className="max-w-md mx-auto text-center space-y-6">
      <div className="bg-accent/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
        <Mail className="h-10 w-10 text-accent" />
      </div>

      <h1 className="text-3xl font-bold">Check Your Email</h1>
      
      <p className="text-muted-foreground">
        We've sent a confirmation link to your email address. Please click the link to verify your account.
      </p>
      
      <div className="pt-4 flex flex-col space-y-4">
        <Button onClick={() => navigate("/auth/login")} className="mx-auto">
          Go to Login
        </Button>
        <Button onClick={() => navigate("/")} variant="outline" className="mx-auto">
          Return to Home
        </Button>
      </div>
    </div>
  );
}
