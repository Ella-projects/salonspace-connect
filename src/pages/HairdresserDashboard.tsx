
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Search,
  CreditCard,
  Calendar,
  Users,
  Scissors,
  MapPin,
  Bell,
  Settings,
  LogOut
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function HairdresserDashboard() {
  const { profile, signOut, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log("HairdresserDashboard loaded with profile:", profile);
  }, [profile]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full mx-auto"></div>
          <p className="text-lg font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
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
      <div className="sticky top-0 z-30 w-full border-b backdrop-blur-sm bg-background/90">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scissors className="h-5 w-5 text-accent" />
              <span className="font-semibold text-lg">HairSpace</span>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="hidden md:flex gap-1">
                <Bell className="h-4 w-4" />
                <span className="sr-only md:not-sr-only md:inline-block">Notifications</span>
              </Button>
              
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="rounded-full h-8 w-8 p-0 md:hidden">
                    <Settings className="h-4 w-4" />
                    <span className="sr-only">Settings</span>
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Menu</SheetTitle>
                    <SheetDescription>
                      Quick actions and navigation
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-1">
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
          <div className="mb-8 animate-fade-in">
            <div className="bg-gradient-to-r from-accent/10 to-background p-6 rounded-xl">
              <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {profile?.full_name || "Hairdresser"}!</h1>
              <p className="text-muted-foreground mt-1">
                Find and book your perfect salon space
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800/30 animate-fade-in animate-delay-100">
              <CardHeader className="pb-2">
                <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Search className="h-6 w-6 text-purple-500" />
                </div>
                <CardTitle className="text-lg">Spaces</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">48</p>
                <p className="text-sm text-muted-foreground">Available now</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800/30 animate-fade-in animate-delay-200">
              <CardHeader className="pb-2">
                <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Calendar className="h-6 w-6 text-blue-500" />
                </div>
                <CardTitle className="text-lg">Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">3</p>
                <p className="text-sm text-muted-foreground">Your reservations</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800/30 animate-fade-in animate-delay-300">
              <CardHeader className="pb-2">
                <div className="bg-green-100 dark:bg-green-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <CreditCard className="h-6 w-6 text-green-500" />
                </div>
                <CardTitle className="text-lg">Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">$320</p>
                <p className="text-sm text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border-amber-200 dark:border-amber-800/30 animate-fade-in animate-delay-400">
              <CardHeader className="pb-2">
                <div className="bg-amber-100 dark:bg-amber-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Users className="h-6 w-6 text-amber-500" />
                </div>
                <CardTitle className="text-lg">Salons</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">15</p>
                <p className="text-sm text-muted-foreground">Favorited</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card className="col-span-3 lg:col-span-2 lg:row-span-2 animate-fade-in animate-delay-500">
              <CardHeader className="bg-accent/5 pb-6">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Find Your Perfect Space
                </CardTitle>
                <CardDescription>
                  Search for available salon spaces, book appointments or long-term rentals
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Button className="bg-accent hover:bg-accent/90 h-12">
                      <Search className="mr-2 h-5 w-5" />
                      Find a Space
                    </Button>
                    <Button variant="outline" className="h-12">
                      <Calendar className="mr-2 h-5 w-5" />
                      My Bookings
                    </Button>
                    <Button variant="outline" className="h-12">
                      <CreditCard className="mr-2 h-5 w-5" />
                      Payments
                    </Button>
                  </div>
                  
                  <div className="mt-4 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                      <Card key={i} className="overflow-hidden">
                        <div className="aspect-video bg-muted">
                          <div className="h-full w-full bg-secondary/50 flex items-center justify-center">
                            <Scissors className="h-8 w-8 text-muted-foreground/50" />
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <p className="font-medium truncate">Salon Space {i}</p>
                          <p className="text-sm text-muted-foreground mt-1 flex items-center">
                            <MapPin className="h-3 w-3 mr-1" /> Downtown
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button variant="ghost" size="sm" className="ml-auto">
                  View all spaces
                </Button>
              </CardFooter>
            </Card>
            
            <Card className="animate-fade-in animate-delay-600">
              <CardHeader>
                <CardTitle className="text-lg">Upcoming Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="bg-primary/5 rounded-lg p-2 shrink-0">
                        <Calendar className="h-5 w-5 text-primary/70" />
                      </div>
                      <div>
                        <p className="font-medium">Salon Appointment {i}</p>
                        <p className="text-sm text-muted-foreground">
                          {i === 1 ? "Tomorrow" : "Next Week"}, 10:00 AM
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button variant="ghost" size="sm" className="ml-auto">
                  View all bookings
                </Button>
              </CardFooter>
            </Card>
            
            <Card className="animate-fade-in animate-delay-700">
              <CardHeader>
                <CardTitle className="text-lg">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className={`bg-${i === 1 ? "green" : i === 2 ? "blue" : "amber"}-100 dark:bg-${i === 1 ? "green" : i === 2 ? "blue" : "amber"}-900/30 rounded-full p-1.5 shrink-0`}>
                        {i === 1 ? (
                          <CreditCard className="h-4 w-4 text-green-600 dark:text-green-400" />
                        ) : i === 2 ? (
                          <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {i === 1
                            ? "Payment Successful"
                            : i === 2
                            ? "Booking Confirmed"
                            : "Added to Favorites"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {i === 1 ? "2 hours ago" : i === 2 ? "Yesterday" : "3 days ago"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
