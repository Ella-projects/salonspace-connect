
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Calendar, MapPin, ChevronRight } from "lucide-react";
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
            <EmptySpacesState />
          )}
        </div>
      </CardContent>
      {/* The CardFooter section is removed completely */}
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

function EmptySpacesState() {
  return (
    <div className="mt-6 text-center py-12">
      <div className="mx-auto flex flex-col items-center max-w-sm">
        <MapPin className="h-12 w-12 text-muted-foreground/40 mb-4" />
        <h3 className="text-lg font-medium mb-2">No salon spaces to display</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Find and book your perfect salon space to get started
        </p>
        <Button asChild>
          <Link to="/search">
            <Search className="mr-2 h-4 w-4" />
            Search for Spaces
          </Link>
        </Button>
      </div>
    </div>
  );
}

