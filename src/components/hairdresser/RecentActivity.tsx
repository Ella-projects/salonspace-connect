
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Bell, Calendar, CreditCard, Star } from "lucide-react";

export default function RecentActivity() {
  const activities = [
    { title: "Booking Confirmed", time: "2 hours ago", icon: <Calendar className="h-4 w-4 text-green-600 dark:text-green-400" />, color: "bg-green-100 dark:bg-green-900/30" },
    { title: "Payment Processed", time: "Yesterday", icon: <CreditCard className="h-4 w-4 text-blue-600 dark:text-blue-400" />, color: "bg-blue-100 dark:bg-blue-900/30" },
    { title: "Salon Added to Favorites", time: "3 days ago", icon: <Star className="h-4 w-4 text-amber-600 dark:text-amber-400" />, color: "bg-amber-100 dark:bg-amber-900/30" },
  ];

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Bell className="h-4 w-4 text-accent" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity, i) => (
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
  );
}
