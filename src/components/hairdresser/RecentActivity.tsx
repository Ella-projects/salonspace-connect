
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Bell, Calendar, CreditCard, Star } from "lucide-react";

export default function RecentActivity() {
  const activities = [
    { title: "Booking confirmed", time: "2 hours ago", icon: <Calendar className="h-4 w-4 text-muted-foreground" />, color: "bg-muted" },
    { title: "Payment processed", time: "Yesterday", icon: <CreditCard className="h-4 w-4 text-muted-foreground" />, color: "bg-muted" },
    { title: "Salon added to favourites", time: "3 days ago", icon: <Star className="h-4 w-4 text-muted-foreground" />, color: "bg-muted" },
  ];

  return (
    <Card>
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
