
import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import PaymentForm from "@/components/payment/PaymentForm";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Dashboard() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [showPayment, setShowPayment] = useState(false);
  const isMobile = useIsMobile();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    // You could perform additional actions here
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
          <Button onClick={handleSignOut} variant="outline">Sign Out</Button>
        </div>

        <div className="bg-card p-4 sm:p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Welcome, {profile?.full_name || "User"}!</h2>
          <p className="text-muted-foreground mb-4">
            You are logged in as a {profile?.role === 'salon_owner' ? 'Salon Owner' : 'Hairdresser'}.
          </p>
          
          {profile?.role === 'salon_owner' ? (
            <div className="space-y-4">
              <p>As a salon owner, you can:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Create listings for your salon spaces</li>
                <li>Manage booking requests</li>
                <li>Communicate with hairdressers</li>
              </ul>
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <Button className="w-full sm:w-auto">Create a Listing</Button>
                <Dialog open={showPayment} onOpenChange={setShowPayment}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full sm:w-auto">Receive Payments</Button>
                  </DialogTrigger>
                  <DialogContent className={isMobile ? "w-[calc(100vw-32px)]" : "sm:max-w-md"}>
                    <PaymentForm 
                      amount={9900} 
                      description="Premium listing fee"
                      onSuccess={handlePaymentSuccess}
                      onCancel={handlePaymentCancel}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p>As a hairdresser, you can:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Search for available salon spaces</li>
                <li>Book appointments or long-term rentals</li>
                <li>Communicate with salon owners</li>
              </ul>
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <Button className="w-full sm:w-auto">Find a Space</Button>
                <Dialog open={showPayment} onOpenChange={setShowPayment}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full sm:w-auto">Make a Payment</Button>
                  </DialogTrigger>
                  <DialogContent className={isMobile ? "w-[calc(100vw-32px)]" : "sm:max-w-md"}>
                    <PaymentForm 
                      amount={5000} 
                      description="Salon space booking fee"
                      onSuccess={handlePaymentSuccess}
                      onCancel={handlePaymentCancel}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
