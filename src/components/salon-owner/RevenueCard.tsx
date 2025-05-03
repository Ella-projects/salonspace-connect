
import React from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, ChevronRight } from "lucide-react";

export default function RevenueCard() {
  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart className="h-4 w-4 text-accent" />
          Revenue Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">Total Revenue (30 days)</p>
            <p className="text-2xl font-bold mt-1">£3,540</p>
            <div className="text-xs text-green-600 dark:text-green-400 mt-1">+12% from last month</div>
          </div>
          
          <div className="space-y-3">
            {[
              { label: "Bookings", value: "£2,400", percentage: "68%" },
              { label: "Add-ons", value: "£780", percentage: "22%" },
              { label: "Service Fees", value: "£360", percentage: "10%" },
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="text-sm">{item.label}</span>
                <div className="text-right">
                  <span className="text-sm font-medium">{item.value}</span>
                  <span className="text-xs text-muted-foreground ml-2">({item.percentage})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t px-6 py-4">
        <Button variant="ghost" size="sm" className="ml-auto">
          View full report
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
