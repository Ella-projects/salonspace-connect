
import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import PaymentForm from "@/components/payment/PaymentForm";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

export default function Dashboard() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [showPayment, setShowPayment] = useState(false);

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
    <div className="container mx-auto py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Button onClick={handleSignOut} variant="outline">Sign Out</Button>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-sm">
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
              <div className="flex gap-4 mt-4">
                <Button>Create a Listing</Button>
                <Dialog open={showPayment} onOpenChange={setShowPayment}>
                  <DialogTrigger asChild>
                    <Button variant="outline">Receive Payments</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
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
              <div className="flex gap-4 mt-4">
                <Button>Find a Space</Button>
                <Dialog open={showPayment} onOpenChange={setShowPayment}>
                  <DialogTrigger asChild>
                    <Button variant="outline">Make a Payment</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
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
