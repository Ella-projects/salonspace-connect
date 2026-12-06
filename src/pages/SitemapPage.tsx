
import React from "react";
import { Link } from "react-router-dom";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const SitemapPage = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-grow container mx-auto px-4 py-20 sm:px-6 sm:py-24">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-medium mb-4">Sitemap</h1>
          <p className="text-muted-foreground mb-10 max-w-3xl">
            Find all the pages and resources available on Beauty Connect in one place.
          </p>

          <div className="grid gap-8">
            {/* Public pages */}
            <Card>
              <CardHeader>
                <CardTitle>Public pages</CardTitle>
                <CardDescription>Pages accessible to all users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <h3 className="font-medium">Main</h3>
                    <ul className="space-y-1">
                      <li><Link to="/" className="text-sm hover:underline text-primary">Homepage</Link></li>
                      <li><Link to="/search" className="text-sm hover:underline text-primary">Search Salons</Link></li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-medium">Information</h3>
                    <ul className="space-y-1">
                      <li><Link to="/sitemap" className="text-sm hover:underline text-primary">Sitemap</Link></li>
                      <li><Link to="/about-us" className="text-sm hover:underline text-primary">About us</Link></li>
                      <li><Link to="/contact" className="text-sm hover:underline text-primary">Common questions</Link></li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account pages */}
            <Card>
              <CardHeader>
                <CardTitle>Account pages</CardTitle>
                <CardDescription>Pages for user login and registration</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <li><Link to="/auth/login" className="text-sm hover:underline text-primary">Login</Link></li>
                  <li><Link to="/auth/signup" className="text-sm hover:underline text-primary">Sign Up</Link></li>
                  <li><Link to="/auth/confirm-signup" className="text-sm hover:underline text-primary">Confirm Signup</Link></li>
                </ul>
              </CardContent>
            </Card>

            {/* Salon owner pages */}
            <Card>
              <CardHeader>
                <CardTitle>Salon owner pages</CardTitle>
                <CardDescription>Pages for salon owners (requires authentication)</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <li><Link to="/salon-owner" className="text-sm hover:underline text-primary">Dashboard</Link></li>
                  <li><Link to="/salon-listings" className="text-sm hover:underline text-primary">Salon Listings</Link></li>
                  <li><Link to="/list-salon" className="text-sm hover:underline text-primary">List a Salon</Link></li>
                </ul>
              </CardContent>
            </Card>

            {/* Hairdresser pages */}
            <Card>
              <CardHeader>
                <CardTitle>Hairdresser pages</CardTitle>
                <CardDescription>Pages for hairdressers (requires authentication)</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <li><Link to="/hairdresser" className="text-sm hover:underline text-primary">Dashboard</Link></li>
                  <li><Link to="/hairdresser/edit-profile" className="text-sm hover:underline text-primary">Edit Profile</Link></li>
                </ul>
              </CardContent>
            </Card>

            {/* Payment pages */}
            <Card>
              <CardHeader>
                <CardTitle>Payment pages</CardTitle>
                <CardDescription>Pages related to payment processing</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <li><Link to="/payment/success" className="text-sm hover:underline text-primary">Payment Success</Link></li>
                  <li><Link to="/payment/cancel" className="text-sm hover:underline text-primary">Payment Cancel</Link></li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SitemapPage;
