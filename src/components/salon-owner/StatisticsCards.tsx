
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layout, CreditCard, Calendar, Users } from "lucide-react";

export default function StatisticsCards() {
  return (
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
  );
}
