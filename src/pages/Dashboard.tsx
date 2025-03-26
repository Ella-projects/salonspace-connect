
import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import PaymentForm from "@/components/payment/PaymentForm";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Layout, CreditCard, Search, Users, Calendar } from "lucide-react";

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
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
  };

  const isOwner = profile?.role === 'salon_owner';

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {profile?.full_name || "User"}!</h1>
              <p className="text-muted-foreground mt-1">
                {isOwner ? 'Manage your salon listings and bookings' : 'Find and book your perfect salon space'}
              </p>
            </div>
            <Button onClick={handleSignOut} variant="outline" size="sm" className="shrink-0">
              Sign Out
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800/30">
              <CardHeader className="pb-2">
                <div className="bg-purple-100 dark:bg-purple-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <Layout className="h-5 w-5 text-purple-500" />
                </div>
                <CardTitle className="text-lg">Spaces</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{isOwner ? '12' : '48'}</p>
                <p className="text-sm text-muted-foreground">{isOwner ? 'Your listings' : 'Available now'}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800/30">
              <CardHeader className="pb-2">
                <div className="bg-blue-100 dark:bg-blue-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                </div>
                <CardTitle className="text-lg">Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{isOwner ? '8' : '3'}</p>
                <p className="text-sm text-muted-foreground">{isOwner ? 'Active reservations' : 'Your reservations'}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800/30">
              <CardHeader className="pb-2">
                <div className="bg-green-100 dark:bg-green-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <CreditCard className="h-5 w-5 text-green-500" />
                </div>
                <CardTitle className="text-lg">Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">${isOwner ? '1,240' : '0'}</p>
                <p className="text-sm text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border-amber-200 dark:border-amber-800/30">
              <CardHeader className="pb-2">
                <div className="bg-amber-100 dark:bg-amber-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <Users className="h-5 w-5 text-amber-500" />
                </div>
                <CardTitle className="text-lg">{isOwner ? 'Clients' : 'Salons'}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{isOwner ? '26' : '15'}</p>
                <p className="text-sm text-muted-foreground">{isOwner ? 'Total hairdressers' : 'Favorited'}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="mb-8 overflow-hidden">
            <CardHeader className="bg-accent/10 pb-8">
              <CardTitle>{isOwner ? 'Manage Your Salon' : 'Find Your Perfect Space'}</CardTitle>
              <CardDescription>
                {isOwner 
                  ? 'Create listings, manage bookings, and communicate with hairdressers' 
                  : 'Search for available salon spaces, book appointments or long-term rentals'}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="space-y-6">
                {isOwner ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Button className="bg-accent hover:bg-accent/90">
                        Create a Listing
                      </Button>
                      <Dialog open={showPayment} onOpenChange={setShowPayment}>
                        <DialogTrigger asChild>
                          <Button variant="outline">
                            <CreditCard className="mr-2 h-4 w-4" />
                            Receive Payments
                          </Button>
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
                      <Button variant="outline">
                        <Calendar className="mr-2 h-4 w-4" />
                        View Calendar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Button className="bg-accent hover:bg-accent/90">
                        <Search className="mr-2 h-4 w-4" />
                        Find a Space
                      </Button>
                      <Dialog open={showPayment} onOpenChange={setShowPayment}>
                        <DialogTrigger asChild>
                          <Button variant="outline">
                            <CreditCard className="mr-2 h-4 w-4" />
                            Make a Payment
                          </Button>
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
                      <Button variant="outline">
                        <Calendar className="mr-2 h-4 w-4" />
                        My Bookings
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
