
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import {
  Search,
  CreditCard,
  Calendar,
  Users,
  Scissors,
  MapPin,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  Clock,
  Star
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";

export default function HairdresserDashboard() {
  const { profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    console.log("HairdresserDashboard loaded with profile:", profile);
  }, [profile]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // Display a toast notification when dashboard loads
  useEffect(() => {
    if (profile && !loading) {
      toast({
        title: "Welcome to your dashboard",
        description: `Hello, ${profile.full_name || "Hairdresser"}!`,
      });
    }
  }, [profile, loading, toast]);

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
              <Scissors className="h-5 w-5 text-accent" />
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
                      Welcome, {profile?.full_name || "Hairdresser"}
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
              
              <div className="hidden md:flex gap-2">
                <Button onClick={handleSignOut} variant="outline" size="sm">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome section */}
          <div className="mb-8 animate-fade-in">
            <div className="bg-gradient-to-r from-accent/10 to-background p-6 rounded-xl">
              <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {profile?.full_name || "Hairdresser"}!</h1>
              <p className="text-muted-foreground mt-1">
                Find and book your perfect salon space
              </p>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Search className="h-6 w-6 text-purple-500" />
                </div>
                <CardTitle className="text-lg">Available Spaces</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">48</p>
                <p className="text-sm text-muted-foreground">Ready to book now</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Calendar className="h-6 w-6 text-blue-500" />
                </div>
                <CardTitle className="text-lg">Active Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">3</p>
                <p className="text-sm text-muted-foreground">Current reservations</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-green-100 dark:bg-green-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <CreditCard className="h-6 w-6 text-green-500" />
                </div>
                <CardTitle className="text-lg">Monthly Spend</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">$320</p>
                <p className="text-sm text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border-amber-200 dark:border-amber-800/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-amber-100 dark:bg-amber-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-2">
                  <Star className="h-6 w-6 text-amber-500" />
                </div>
                <CardTitle className="text-lg">Favorite Salons</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">15</p>
                <p className="text-sm text-muted-foreground">Saved locations</p>
              </CardContent>
            </Card>
          </div>

          {/* Main content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card className="col-span-1 lg:col-span-2 lg:row-span-2 animate-fade-in overflow-hidden">
              <CardHeader className="bg-accent/5 pb-6">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Available Salon Spaces
                </CardTitle>
                <CardDescription>
                  Find and book spaces that match your style and budget
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {/* Action buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Button className="bg-accent hover:bg-accent/90 h-10">
                      <Search className="mr-2 h-4 w-4" />
                      Find Spaces
                    </Button>
                    <Button variant="outline" className="h-10">
                      <Calendar className="mr-2 h-4 w-4" />
                      My Bookings
                    </Button>
                    <Button variant="outline" className="h-10">
                      <MapPin className="mr-2 h-4 w-4" />
                      Near Me
                    </Button>
                  </div>
                  
                  {/* Featured spaces */}
                  <div className="mt-6 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      { name: "Modern Studio", area: "Downtown", price: "$45/hr", image: "bg-gradient-to-br from-pink-100 to-purple-200 dark:from-pink-900/20 dark:to-purple-800/20" },
                      { name: "Luxury Salon", area: "Uptown", price: "$65/hr", image: "bg-gradient-to-br from-blue-100 to-indigo-200 dark:from-blue-900/20 dark:to-indigo-800/20" },
                      { name: "Cozy Space", area: "Westside", price: "$38/hr", image: "bg-gradient-to-br from-amber-100 to-orange-200 dark:from-amber-900/20 dark:to-orange-800/20" },
                    ].map((space, i) => (
                      <Card key={i} className="overflow-hidden shadow-sm transition-all hover:shadow-md">
                        <div className={`aspect-video ${space.image} flex items-center justify-center`}>
                          <Scissors className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{space.name}</p>
                              <p className="text-sm text-muted-foreground mt-1 flex items-center">
                                <MapPin className="h-3 w-3 mr-1" /> {space.area}
                              </p>
                            </div>
                            <div className="text-sm font-medium text-accent">{space.price}</div>
                          </div>
                          <Button variant="ghost" size="sm" className="w-full mt-2 flex justify-between">
                            View Details <ChevronRight className="h-4 w-4" />
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button variant="ghost" size="sm" className="ml-auto">
                  View all spaces
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
            
            {/* Sidebar cards */}
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-accent" />
                  Upcoming Bookings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { title: "Hair Styling Studio", date: "Tomorrow, 10:00 AM", location: "Downtown" },
                    { title: "Premium Salon Suite", date: "Friday, 2:00 PM", location: "Eastside" },
                  ].map((booking, i) => (
                    <div key={i} className="flex gap-3 p-3 rounded-lg hover:bg-accent/5 transition-colors">
                      <div className="bg-primary/5 rounded-lg p-2 shrink-0">
                        <Clock className="h-5 w-5 text-primary/70" />
                      </div>
                      <div>
                        <p className="font-medium">{booking.title}</p>
                        <p className="text-sm text-muted-foreground">{booking.date}</p>
                        <div className="flex items-center mt-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 mr-1" /> {booking.location}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button variant="ghost" size="sm" className="ml-auto">
                  Manage bookings
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
            
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="h-4 w-4 text-accent" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { title: "Booking Confirmed", time: "2 hours ago", icon: <Calendar className="h-4 w-4 text-green-600 dark:text-green-400" />, color: "bg-green-100 dark:bg-green-900/30" },
                    { title: "Payment Processed", time: "Yesterday", icon: <CreditCard className="h-4 w-4 text-blue-600 dark:text-blue-400" />, color: "bg-blue-100 dark:bg-blue-900/30" },
                    { title: "Salon Added to Favorites", time: "3 days ago", icon: <Star className="h-4 w-4 text-amber-600 dark:text-amber-400" />, color: "bg-amber-100 dark:bg-amber-900/30" },
                  ].map((activity, i) => (
                    <div key={i} className="flex gap-3 p-2 rounded-lg hover:bg-accent/5 transition-colors">
                      <div className={`${activity.color} rounded-full p-1.5 shrink-0`}>
                        {activity.icon}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{activity.title}</p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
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
