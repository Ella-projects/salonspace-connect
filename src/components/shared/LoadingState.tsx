
import React from "react";

interface LoadingStateProps {
  message?: string;
}

export default function LoadingState({ message = "Loading your dashboard..." }: LoadingStateProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-secondary/20">
      <div className="space-y-4 text-center">
        <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full mx-auto"></div>
        <p className="text-lg font-medium">{message}</p>
      </div>
    </div>
  );
}
