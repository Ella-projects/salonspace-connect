
import React from "react";

export const ListSalonHeader: React.FC = () => {
  return (
    <div className="bg-accent/10 py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">List Your Salon Space</h1>
          <p className="text-muted-foreground mb-6">
            Connect with independent hairdressers looking for their next salon space. Create a listing to showcase what makes your salon special.
          </p>
        </div>
      </div>
    </div>
  );
};
