import React from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

export default function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { heading: string; body: React.ReactNode }[];
}) {
  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main className="container mx-auto max-w-2xl px-4 pt-32 pb-16 md:pt-40 md:pb-24">
        <h1 className="text-4xl font-display font-medium mb-2">{title}</h1>
        <p className="text-sm text-muted-foreground mb-10">Last updated {updated}</p>
        <div className="space-y-8">
          {sections.map(({ heading, body }) => (
            <section key={heading}>
              <h2 className="text-lg font-medium mb-2">{heading}</h2>
              <div className="space-y-3 text-muted-foreground">{body}</div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
