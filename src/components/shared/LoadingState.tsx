
import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";

interface LoadingStateProps {
  message?: string;
  timeout?: number; // Timeout in milliseconds
  redirectPath?: string; // Path to redirect to after timeout
  showRedirectButton?: boolean; // Whether to show the redirect button
}

export default function LoadingState({
  message = "Loading your dashboard...",
  timeout = 15000, // Default timeout of 15 seconds
  redirectPath = "/",
  showRedirectButton = false
}: LoadingStateProps) {
  const [progress, setProgress] = useState(0);
  const [showTimeoutMessage, setShowTimeoutMessage] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const startTime = Date.now();
    const endTime = startTime + timeout;
    
    // Update progress every 100ms
    const interval = setInterval(() => {
      const currentTime = Date.now();
      const elapsed = currentTime - startTime;
      const calculatedProgress = Math.min((elapsed / timeout) * 100, 100);
      
      setProgress(calculatedProgress);
      
      // Show timeout message when we reach 100%
      if (calculatedProgress >= 100) {
        setShowTimeoutMessage(true);
        clearInterval(interval);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [timeout]);

  const handleRedirect = () => {
    navigate(redirectPath);
  };

  // Simple spinner version
  if (!showRedirectButton) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-secondary/20">
        <div className="space-y-4 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full mx-auto"></div>
          <p className="text-lg font-medium">{message}</p>
        </div>
      </div>
    );
  }

  // Enhanced version with progress and timeout handling
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-background to-secondary/20">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Loader2 className="h-12 w-12 text-accent animate-spin" />
          </div>
          <CardTitle className="text-center text-xl">{message}</CardTitle>
          {showTimeoutMessage && (
            <CardDescription className="text-center mt-2 text-amber-600">
              This is taking longer than expected.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="h-2 mb-4" />
          {showTimeoutMessage && (
            <p className="text-sm text-center text-muted-foreground">
              You can continue to wait or proceed to the home page.
            </p>
          )}
        </CardContent>
        {showTimeoutMessage && showRedirectButton && (
          <CardFooter className="flex justify-center">
            <Button onClick={handleRedirect}>
              Continue to Homepage
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
