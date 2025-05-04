
import React from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

export const ListSalonLoadingState: React.FC = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />
      <main className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </main>
      <Footer />
    </div>
  );
};
