
import React from "react";

interface WelcomeSectionProps {
  fullName?: string;
}

export default function WelcomeSection({ fullName }: WelcomeSectionProps) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl sm:text-3xl font-medium">Dashboard</h1>
      <p className="text-muted-foreground mt-1">
        {fullName ? `${fullName}. ` : ""}Find and book your perfect salon space
      </p>
    </div>
  );
}
