
import React from "react";
import { CreditCard } from "lucide-react";

export default function PaymentDashboard() {
  return (
    <div className="space-y-6">
      {/* Payment info message */}
      <div className="bg-accent/20 p-6 rounded-lg flex gap-4 items-center">
        <div className="bg-accent/20 p-3 rounded-full">
          <CreditCard className="h-6 w-6 text-accent" />
        </div>
        <div>
          <h3 className="text-lg font-medium mb-1">Payment Processing</h3>
          <p className="text-muted-foreground">
            Payments are securely processed through Stripe and transferred to your connected bank account.
          </p>
        </div>
      </div>
    </div>
  );
}
