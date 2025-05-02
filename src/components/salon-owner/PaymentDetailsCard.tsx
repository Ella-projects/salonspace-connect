
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { CreditCard } from "lucide-react";
import { SalonPaymentDetails } from "@/lib/supabase/types";
import StripeRedirectHandler from "./StripeRedirectHandler";
import StripeConnectSection from "./StripeConnectSection";
import BankDetailsForm from "./BankDetailsForm";

// Define an extended interface for the payment details that includes Stripe fields
interface ExtendedSalonPaymentDetails extends SalonPaymentDetails {
  stripe_customer_id?: string;
  stripe_account_id?: string;
  stripe_account_status?: string;
}

export default function PaymentDetailsCard() {
  const { profile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [hasPaymentInfo, setHasPaymentInfo] = useState(false);
  const [stripeAccountId, setStripeAccountId] = useState<string | null>(null);
  const [stripeAccountStatus, setStripeAccountStatus] = useState<string>('not_connected');
  const [currentAccountNumber, setCurrentAccountNumber] = useState<string>('');
  const [currentRoutingNumber, setCurrentRoutingNumber] = useState<string>('');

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
        .select('*')
        .eq('user_id', profile?.id)
        .maybeSingle();
        
      if (error) {
        console.error('Error fetching payment details:', error);
        return;
      }
      
      if (data) {
        const paymentDetails = data as ExtendedSalonPaymentDetails;
        // Save the full account number securely (but hidden from UI)
        setCurrentAccountNumber(paymentDetails.account_number);
        setCurrentRoutingNumber(paymentDetails.routing_number);
        
        // Set form values in the Bank Details component
        setHasPaymentInfo(true);
        
        // Set Stripe account info if available
        if (paymentDetails.stripe_account_id) {
          setStripeAccountId(paymentDetails.stripe_account_id);
          setStripeAccountStatus(paymentDetails.stripe_account_status || 'pending');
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
          <CardTitle className="text-lg">Payment Details</CardTitle>
        </div>
        <CardDescription>
          Update your payment information to receive bookings revenue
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
        <div className="mb-6">
          <StripeConnectSection 
            stripeAccountId={stripeAccountId}
            stripeAccountStatus={stripeAccountStatus}
            profile={profile}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
            setStripeAccountId={setStripeAccountId}
            setStripeAccountStatus={setStripeAccountStatus}
          />
        </div>
        
        {/* Bank details form */}
        <BankDetailsForm
          profile={profile}
          hasPaymentInfo={hasPaymentInfo}
          setHasPaymentInfo={setHasPaymentInfo}
          currentAccountNumber={currentAccountNumber}
          setCurrentAccountNumber={setCurrentAccountNumber}
          currentRoutingNumber={currentRoutingNumber}
          setCurrentRoutingNumber={setCurrentRoutingNumber}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchPaymentDetails={fetchPaymentDetails}
        />
      </CardContent>
      
      <CardFooter className="text-xs text-muted-foreground">
        <p>Your payment details are securely stored and used only for booking payments.</p>
      </CardFooter>
    </Card>
  );
}
