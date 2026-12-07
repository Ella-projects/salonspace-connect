import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layout, CreditCard, Calendar, Users } from "lucide-react";

export default function StatisticsCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Layout className="h-4 w-4" />
            Salon spaces
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-medium tabular-nums">12</p>
          <p className="text-sm text-muted-foreground">Active listings</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Calendar className="h-4 w-4" />
            Current bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-medium tabular-nums">8</p>
          <p className="text-sm text-muted-foreground">Active reservations</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <CreditCard className="h-4 w-4" />
            Monthly revenue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-medium tabular-nums">£1,240</p>
          <p className="text-sm text-muted-foreground">This month</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Users className="h-4 w-4" />
            Hairdressers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-medium tabular-nums">26</p>
          <p className="text-sm text-muted-foreground">Unique clients</p>
        </CardContent>
      </Card>
    </div>
  );
}
