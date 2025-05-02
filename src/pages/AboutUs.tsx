
import React from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main>
        {/* Hero Section */}
        <section className="relative bg-accent/10 pt-16 pb-20 md:pt-24 md:pb-32">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-5xl font-display font-bold mb-6">About Beauty Connect</h1>
              <p className="text-lg text-muted-foreground">
                Connecting salon owners with hairdressers for the perfect workspace solution.
              </p>
            </div>
          </div>
          <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>
        </section>

        {/* Our Story Section */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-display font-bold mb-6">Our Story</h2>
                <p className="text-muted-foreground mb-6">
                  Beauty Connect was founded in 2023 with a simple vision: to revolutionize how salon owners and hairdressers connect and collaborate.
                </p>
                <p className="text-muted-foreground mb-6">
                  We recognized the challenges faced by independent hairdressers looking for flexible workspace solutions, and salon owners with underutilized chairs. Our platform brings these two groups together, creating a vibrant community of beauty professionals.
                </p>
                <p className="text-muted-foreground">
                  Today, Beauty Connect is the leading marketplace for salon chair rentals, with thousands of successful matches and a growing community of satisfied users across the country.
                </p>
              </div>
              <div className="rounded-2xl overflow-hidden shadow-lg bg-gradient-to-br from-accent/10 to-primary/5 p-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col items-center text-center p-4">
                    <div className="text-4xl font-bold text-primary mb-2">1,500+</div>
                    <div className="text-sm text-muted-foreground">Salon Partners</div>
                  </div>
                  <div className="flex flex-col items-center text-center p-4">
                    <div className="text-4xl font-bold text-primary mb-2">8,000+</div>
                    <div className="text-sm text-muted-foreground">Hairdressers</div>
                  </div>
                  <div className="flex flex-col items-center text-center p-4">
                    <div className="text-4xl font-bold text-primary mb-2">30+</div>
                    <div className="text-sm text-muted-foreground">Cities</div>
                  </div>
                  <div className="flex flex-col items-center text-center p-4">
                    <div className="text-4xl font-bold text-primary mb-2">12,000+</div>
                    <div className="text-sm text-muted-foreground">Bookings</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16 bg-accent/5 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">Meet Our Team</h2>
              <p className="text-muted-foreground">
                The passionate individuals behind Beauty Connect, dedicated to transforming the salon industry.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { 
                  name: "Alexandra Reynolds", 
                  role: "Founder & CEO",
                  bio: "Former salon owner with 15 years in the beauty industry. Passionate about empowering beauty entrepreneurs."
                },
                { 
                  name: "Michael Chen", 
                  role: "CTO",
                  bio: "Tech veteran with experience at multiple successful startups. Focused on creating seamless user experiences."
                },
                { 
                  name: "Sofia Rodriguez", 
                  role: "Head of Partnerships",
                  bio: "Former marketing executive with a specialty in building strategic partnerships in the beauty sector."
                },
                { 
                  name: "David Kim", 
                  role: "Lead Designer",
                  bio: "Award-winning UX/UI designer passionate about creating beautiful and functional digital experiences."
                },
                { 
                  name: "Jasmine Clark", 
                  role: "Community Manager",
                  bio: "Beauty industry influencer who brings together our community of salon owners and hairdressers."
                },
                { 
                  name: "Marcus Johnson", 
                  role: "Finance Director",
                  bio: "Financial expert specializing in helping small businesses and entrepreneurs optimize their operations."
                },
              ].map((member, i) => (
                <div key={i} className="bg-card rounded-lg overflow-hidden shadow-md transition-transform hover:shadow-lg">
                  <div className="p-6">
                    <div className="w-24 h-24 bg-accent/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                      <span className="text-xl font-bold text-accent">
                        {member.name.split(" ").map(n => n[0]).join("")}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-center mb-1">{member.name}</h3>
                    <p className="text-sm text-primary text-center mb-3">{member.role}</p>
                    <p className="text-sm text-muted-foreground text-center">{member.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-6">Join the Beauty Connect Community</h2>
              <p className="text-lg mb-8 text-muted-foreground">
                Whether you're a salon owner with space to share or a hairdresser looking for the perfect chair, 
                Beauty Connect is here to help you succeed.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link to="/auth/signup">
                  <Button size="lg" className="w-full sm:w-auto">
                    Get Started
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    Contact Us <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
