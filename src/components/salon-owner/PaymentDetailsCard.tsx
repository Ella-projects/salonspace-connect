
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { CreditCard } from "lucide-react";
import StripeRedirectHandler from "./StripeRedirectHandler";
import StripeConnectSection from "./StripeConnectSection";

export default function PaymentDetailsCard() {
  const { profile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [stripeAccountId, setStripeAccountId] = useState<string | null>(null);
  const [stripeAccountStatus, setStripeAccountStatus] = useState<string>('not_connected');

  // Fetch current payment details
  useEffect(() => {
    if (profile) {
      fetchPaymentDetails();
    }
  }, [profile]);
  
  const fetchPaymentDetails = async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('salon_payment_details')
        .select('stripe_account_id, stripe_account_status')
        .eq('user_id', profile?.id)
        .maybeSingle();
        
      if (error) {
        console.error('Error fetching payment details:', error);
        return;
      }
      
      if (data) {
        // Set Stripe account info if available
        if (data.stripe_account_id) {
          setStripeAccountId(data.stripe_account_id);
          setStripeAccountStatus(data.stripe_account_status || 'pending');
        }
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Payment Setup</CardTitle>
        </div>
        <CardDescription>
          Connect your Stripe account to receive bookings revenue automatically
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {/* Handle Stripe redirect parameters */}
        <StripeRedirectHandler 
          profile={profile}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          setStripeAccountId={setStripeAccountId}
          setStripeAccountStatus={setStripeAccountStatus}
        />
        
        {/* Stripe Connect integration section */}
        <StripeConnectSection 
          stripeAccountId={stripeAccountId}
          stripeAccountStatus={stripeAccountStatus}
          profile={profile}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          setStripeAccountId={setStripeAccountId}
          setStripeAccountStatus={setStripeAccountStatus}
        />
      </CardContent>
      
      <CardFooter className="text-xs text-muted-foreground">
        <p>Stripe handles all your payment processing and payouts securely.</p>
      </CardFooter>
    </Card>
  );
}
