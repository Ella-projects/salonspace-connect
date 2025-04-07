
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Calendar, MapPin, ChevronRight, Scissors, MessageSquare } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import UpcomingBookings from "./UpcomingBookings";

export default function SalonSpaces() {
  const [activeView, setActiveView] = useState<"spaces" | "bookings" | "messages">("spaces");
  const navigate = useNavigate();

  const switchToMessages = () => {
    navigate("/hairdresser?tab=messages");
  };

  return (
    <Card className="col-span-1 lg:col-span-2 lg:row-span-2 animate-fade-in overflow-hidden">
      <CardHeader className="bg-accent/5 pb-6">
        <CardTitle className="flex items-center gap-2">
          {activeView === "spaces" && <MapPin className="h-5 w-5" />}
          {activeView === "bookings" && <Calendar className="h-5 w-5" />}
          {activeView === "messages" && <MessageSquare className="h-5 w-5" />}
          
          {activeView === "spaces" && "Available Salon Spaces"}
          {activeView === "bookings" && "My Bookings"}
          {activeView === "messages" && "Messages"}
        </CardTitle>
        <CardDescription>
          {activeView === "spaces" && "Find and book spaces that match your style and budget"}
          {activeView === "bookings" && "Manage your upcoming salon space bookings"}
          {activeView === "messages" && "Chat with salon owners about your bookings"}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Action buttons */}
          <ActionButtons activeView={activeView} setActiveView={setActiveView} switchToMessages={switchToMessages} />
          
          {/* Content based on selected view */}
          {activeView === "spaces" && <FeaturedSpaces />}
          {activeView === "bookings" && <UpcomingBookings />}
        </div>
      </CardContent>
    </Card>
  );
}

interface ActionButtonsProps {
  activeView: "spaces" | "bookings" | "messages";
  setActiveView: (view: "spaces" | "bookings" | "messages") => void;
  switchToMessages: () => void;
}

function ActionButtons({ activeView, setActiveView, switchToMessages }: ActionButtonsProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <Button 
        className={`h-10 ${activeView === "spaces" ? "bg-accent hover:bg-accent/90" : "bg-secondary hover:bg-secondary/90"}`}
        onClick={() => setActiveView("spaces")}
      >
        <Search className="mr-2 h-4 w-4" />
        Find Spaces
      </Button>
      <Button 
        variant={activeView === "bookings" ? "default" : "outline"}
        className={`h-10 ${activeView === "bookings" ? "bg-accent hover:bg-accent/90" : ""}`}
        onClick={() => setActiveView("bookings")}
      >
        <Calendar className="mr-2 h-4 w-4" />
        My Bookings
      </Button>
      <Button 
        variant={activeView === "messages" ? "default" : "outline"}
        className={`h-10 ${activeView === "messages" ? "bg-accent hover:bg-accent/90" : ""}`}
        onClick={switchToMessages}
      >
        <MessageSquare className="mr-2 h-4 w-4" />
        Messages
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
