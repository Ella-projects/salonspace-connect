
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Search, CreditCard, Calendar, Star } from "lucide-react";

export default function StatisticsCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      <StatCard 
        title="Available Spaces"
        value="48"
        description="Ready to book now"
        icon={<Search className="h-6 w-6 text-purple-500" />}
        gradient="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800/30"
        iconBg="bg-purple-100 dark:bg-purple-900/30"
      />
      
      <StatCard 
        title="Active Bookings"
        value="3"
        description="Current reservations"
        icon={<Calendar className="h-6 w-6 text-blue-500" />}
        gradient="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800/30"
        iconBg="bg-blue-100 dark:bg-blue-900/30"
      />
      
      <StatCard 
        title="Monthly Spend"
        value="$320"
        description="This month"
        icon={<CreditCard className="h-6 w-6 text-green-500" />}
        gradient="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800/30"
        iconBg="bg-green-100 dark:bg-green-900/30"
      />
      
      <StatCard 
        title="Favorite Salons"
        value="15"
        description="Saved locations"
        icon={<Star className="h-6 w-6 text-amber-500" />}
        gradient="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border-amber-200 dark:border-amber-800/30"
        iconBg="bg-amber-100 dark:bg-amber-900/30"
      />
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  iconBg: string;
}

function StatCard({ title, value, description, icon, gradient, iconBg }: StatCardProps) {
  return (
    <Card className={`${gradient} animate-fade-in`}>
      <CardHeader className="pb-2">
        <div className={`${iconBg} w-12 h-12 rounded-lg flex items-center justify-center mb-2`}>
          {icon}
        </div>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
