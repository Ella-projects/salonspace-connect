
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Layout, 
  CreditCard, 
  Calendar, 
  Users, 
  Scissors, 
  PlusCircle,
  Settings,
  Bell,
  ChevronRight,
  LogOut,
  BarChart,
  Clock,
  Building
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function SalonOwnerDashboard() {
  const { profile, signOut, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log("SalonOwnerDashboard loaded with profile:", profile);
  }, [profile]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-secondary/20">
        <div className="space-y-4 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full mx-auto"></div>
          <p className="text-lg font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-b from-background to-secondary/20">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="bg-red-100 dark:bg-red-900/20 p-4 rounded-lg">
            <p className="text-lg mb-4">Unable to load your profile. Please try again.</p>
            <Button onClick={() => navigate("/auth/login")} size="lg" className="w-full">
              Go to Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/10">
      {/* Header */}
      <div className="sticky top-0 z-30 w-full border-b backdrop-blur-sm bg-background/90">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-accent" />
              <span className="font-semibold text-lg">HairSpace</span>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="rounded-full relative hidden md:flex">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-accent"></span>
                <span className="sr-only">Notifications</span>
              </Button>
              
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="rounded-full h-8 w-8 p-0 md:hidden">
                    <Settings className="h-4 w-4" />
                    <span className="sr-only">Menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Menu</SheetTitle>
                    <SheetDescription>
                      Welcome, {profile?.full_name || "Salon Owner"}
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-1">
                    <Button variant="ghost" className="w-full justify-start">
                      <Bell className="mr-2 h-4 w-4" />
                      Notifications
                    </Button>
                    <Button variant="ghost" className="w-full justify-start">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Button>
                    <Button variant="ghost" className="w-full justify-start" onClick={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
              
              <Button onClick={handleSignOut} variant="outline" size="sm" className="hidden md:flex">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome section */}
          <div className="mb-8 animate-fade-in">
            <div className="bg-gradient-to-r from-accent/10 to-background p-6 rounded-xl">
              <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {profile?.full_name || "Salon Owner"}!</h1>
              <p className="text-muted-foreground mt-1">
                Manage your salon listings and bookings
              </p>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Layout className="h-6 w-6 text-purple-500" />
                </div>
                <CardTitle className="text-lg">Salon Spaces</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">12</p>
                <p className="text-sm text-muted-foreground">Active listings</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Calendar className="h-6 w-6 text-blue-500" />
                </div>
                <CardTitle className="text-lg">Current Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">8</p>
                <p className="text-sm text-muted-foreground">Active reservations</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-green-100 dark:bg-green-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <CreditCard className="h-6 w-6 text-green-500" />
                </div>
                <CardTitle className="text-lg">Monthly Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">$1,240</p>
                <p className="text-sm text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border-amber-200 dark:border-amber-800/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-amber-100 dark:bg-amber-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Users className="h-6 w-6 text-amber-500" />
                </div>
                <CardTitle className="text-lg">Hairdressers</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">26</p>
                <p className="text-sm text-muted-foreground">Unique clients</p>
              </CardContent>
            </Card>
          </div>

          {/* Main content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card className="col-span-1 lg:col-span-2 lg:row-span-2 animate-fade-in overflow-hidden">
              <CardHeader className="bg-accent/5 pb-6">
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Manage Your Salon
                </CardTitle>
                <CardDescription>
                  Create and edit listings, manage bookings and client relationships
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  {/* Action buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Button className="bg-accent hover:bg-accent/90 h-10">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Create Listing
                    </Button>
                    <Button variant="outline" className="h-10">
                      <Calendar className="mr-2 h-4 w-4" />
                      View Calendar
                    </Button>
                    <Button variant="outline" className="h-10">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Payments
                    </Button>
                  </div>
                  
                  {/* Latest bookings */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Latest Bookings</h3>
                    <div className="space-y-3">
                      {[
                        { name: "Alex Johnson", space: "Studio 5", time: "Today, 2:00 PM", status: "Confirmed" },
                        { name: "Maria Garcia", space: "Deluxe Suite", time: "Tomorrow, 10:00 AM", status: "Pending" },
                        { name: "John Smith", space: "Modern Space", time: "Friday, 3:30 PM", status: "Confirmed" },
                      ].map((booking, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/5 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="bg-primary/5 rounded-lg p-2 shrink-0">
                              <Clock className="h-5 w-5 text-primary/70" />
                            </div>
                            <div>
                              <p className="font-medium">{booking.name}</p>
                              <div className="flex flex-col sm:flex-row sm:gap-3">
                                <p className="text-sm text-muted-foreground">{booking.space}</p>
                                <p className="text-sm text-muted-foreground">{booking.time}</p>
                              </div>
                            </div>
                          </div>
                          <div className={`text-sm px-2 py-1 rounded-full ${booking.status === "Confirmed" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"}`}>
                            {booking.status}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Your listings */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Your Top Listings</h3>
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        { name: "Premium Studio", bookings: "5 this week", occupancy: "80%" },
                        { name: "Deluxe Suite", bookings: "3 this week", occupancy: "60%" },
                        { name: "Standard Salon", bookings: "7 this week", occupancy: "90%" },
                      ].map((listing, i) => (
                        <Card key={i} className="shadow-sm">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">{listing.name}</p>
                                <p className="text-sm text-muted-foreground mt-1">{listing.bookings}</p>
                              </div>
                              <div className="text-sm font-medium text-accent">{listing.occupancy}</div>
                            </div>
                            <Button variant="ghost" size="sm" className="w-full mt-2 flex justify-between">
                              View Details <ChevronRight className="h-4 w-4" />
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button variant="ghost" size="sm" className="ml-auto">
                  View all listings
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
            
            {/* Sidebar cards */}
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart className="h-4 w-4 text-accent" />
                  Revenue Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Revenue (30 days)</p>
                    <p className="text-2xl font-bold mt-1">$3,540</p>
                    <div className="text-xs text-green-600 dark:text-green-400 mt-1">+12% from last month</div>
                  </div>
                  
                  <div className="space-y-3">
                    {[
                      { label: "Bookings", value: "$2,400", percentage: "68%" },
                      { label: "Add-ons", value: "$780", percentage: "22%" },
                      { label: "Service Fees", value: "$360", percentage: "10%" },
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center">
                        <span className="text-sm">{item.label}</span>
                        <div className="text-right">
                          <span className="text-sm font-medium">{item.value}</span>
                          <span className="text-xs text-muted-foreground ml-2">({item.percentage})</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button variant="ghost" size="sm" className="ml-auto">
                  View full report
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
            
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Scissors className="h-4 w-4 text-accent" />
                  Top Hairdressers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Sarah Chen", bookings: "12 bookings", revenue: "$840" },
                    { name: "Michael Brown", bookings: "8 bookings", revenue: "$560" },
                    { name: "Jessica Kim", bookings: "7 bookings", revenue: "$420" },
                  ].map((hairdresser, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/5 transition-colors">
                      <div className="bg-accent/10 rounded-full h-10 w-10 flex items-center justify-center shrink-0">
                        <span className="text-sm font-medium text-accent">
                          {hairdresser.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{hairdresser.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{hairdresser.bookings}</span>
                          <span>•</span>
                          <span>{hairdresser.revenue}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button variant="ghost" size="sm" className="ml-auto">
                  View all hairdressers
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
