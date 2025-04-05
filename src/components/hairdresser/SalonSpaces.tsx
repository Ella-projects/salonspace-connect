
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Calendar, MapPin, ChevronRight, Scissors } from "lucide-react";
import { Link } from "react-router-dom";
import UpcomingBookings from "./UpcomingBookings";

export default function SalonSpaces() {
  const [showBookings, setShowBookings] = useState(false);

  const toggleBookings = () => {
    setShowBookings(prev => !prev);
  };

  return (
    <Card className="col-span-1 lg:col-span-2 lg:row-span-2 animate-fade-in overflow-hidden">
      <CardHeader className="bg-accent/5 pb-6">
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          {showBookings ? "My Bookings" : "Available Salon Spaces"}
        </CardTitle>
        <CardDescription>
          {showBookings 
            ? "Manage your upcoming salon space bookings"
            : "Find and book spaces that match your style and budget"
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Action buttons */}
          <ActionButtons toggleBookings={toggleBookings} showBookings={showBookings} />
          
          {/* Content based on selected view */}
          {showBookings ? (
            <div className="mt-6">
              <UpcomingBookings />
            </div>
          ) : (
            <FeaturedSpaces />
          )}
        </div>
      </CardContent>
      <CardFooter className="border-t px-6 py-4">
        <Button variant="ghost" size="sm" className="ml-auto" asChild>
          <Link to={showBookings ? "/bookings" : "/search"}>
            {showBookings ? "View all bookings" : "View all spaces"}
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function ActionButtons({ toggleBookings, showBookings }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Button 
        className={`h-10 ${showBookings ? "bg-secondary hover:bg-secondary/90" : "bg-accent hover:bg-accent/90"}`}
        asChild={!showBookings}
        onClick={showBookings ? toggleBookings : undefined}
      >
        {!showBookings ? (
          <Link to="/search">
            <Search className="mr-2 h-4 w-4" />
            Find Spaces
          </Link>
        ) : (
          <>
            <Search className="mr-2 h-4 w-4" />
            Find Spaces
          </>
        )}
      </Button>
      <Button 
        variant={showBookings ? "default" : "outline"}
        className={`h-10 ${showBookings ? "bg-accent hover:bg-accent/90" : ""}`}
        onClick={toggleBookings}
      >
        <Calendar className="mr-2 h-4 w-4" />
        My Bookings
      </Button>
    </div>
  );
}

function FeaturedSpaces() {
  const spaces = [
    { name: "Modern Studio", area: "Downtown", price: "$45/hr", image: "bg-gradient-to-br from-pink-100 to-purple-200 dark:from-pink-900/20 dark:to-purple-800/20" },
    { name: "Luxury Salon", area: "Uptown", price: "$65/hr", image: "bg-gradient-to-br from-blue-100 to-indigo-200 dark:from-blue-900/20 dark:to-indigo-800/20" },
    { name: "Cozy Space", area: "Westside", price: "$38/hr", image: "bg-gradient-to-br from-amber-100 to-orange-200 dark:from-amber-900/20 dark:to-orange-800/20" },
  ];

  return (
    <div className="mt-6 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {spaces.map((space, i) => (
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
  );
}
