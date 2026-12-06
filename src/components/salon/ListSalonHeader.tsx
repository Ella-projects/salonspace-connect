import React from "react";

export const ListSalonHeader: React.FC = () => {
  return (
    <div className="px-4 pt-28">
      <div className="container mx-auto max-w-3xl">
        <h1 className="text-3xl font-display font-medium mb-2">List your salon</h1>
        <p className="text-muted-foreground">Set your day rate, number of chairs and available dates</p>
      </div>
    </div>
  );
};
