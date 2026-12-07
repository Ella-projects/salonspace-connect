
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Search, CreditCard, Calendar } from "lucide-react";

export default function StatisticsCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
      <StatCard 
        title="Available spaces"
        value="48"
        description="Ready to book now"
        icon={<Search className="h-4 w-4" />}
      />
      
      <StatCard 
        title="Active bookings"
        value="3"
        description="Current reservations"
        icon={<Calendar className="h-4 w-4" />}
      />
      
      <StatCard 
        title="Monthly spend"
        value="£320"
        description="This month"
        icon={<CreditCard className="h-4 w-4" />}
      />
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}

function StatCard({ title, value, description, icon }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-medium tabular-nums">{value}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
