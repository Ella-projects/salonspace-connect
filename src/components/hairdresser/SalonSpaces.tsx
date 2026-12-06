import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import UpcomingBookings from "./UpcomingBookings";

export default function SalonSpaces() {
  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-4 space-y-0 border-b p-6">
        <CardTitle className="text-lg font-medium">Your bookings</CardTitle>
        <Button size="sm" className="bg-accent hover:bg-accent/90" asChild>
          <Link to="/search">
            <Search className="mr-2 h-4 w-4" />
            Find a space
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <UpcomingBookings />
      </CardContent>
    </Card>
  );
}
