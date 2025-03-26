
import React from "react";

interface WelcomeSectionProps {
  fullName?: string;
}

export default function WelcomeSection({ fullName }: WelcomeSectionProps) {
  return (
    <div className="mb-8 animate-fade-in">
      <div className="bg-gradient-to-r from-accent/10 to-background p-6 rounded-xl">
        <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {fullName || "Salon Owner"}!</h1>
        <p className="text-muted-foreground mt-1">
          Manage your salon listings and bookings
        </p>
      </div>
    </div>
  );
}
