
import React from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scissors, ChevronRight } from "lucide-react";

export default function TopHairdressersCard() {
  return (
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
  );
}
