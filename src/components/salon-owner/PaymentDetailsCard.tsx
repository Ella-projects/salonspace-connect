import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CreditCard, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SalonPaymentDetails as DbSalonPaymentDetails } from "@/lib/supabase/types";

// Define an extended interface for the payment details that includes Stripe fields
interface SalonPaymentDetails extends DbSalonPaymentDetails {
  stripe_customer_id?: string;
  stripe_account_id?: string;
  stripe_account_status?: string;
}

const paymentSchema = z.object({
  accountName: z.string().min(2, { message: "Name must be at least 2 characters." }),
  accountNumber: z.string().min(5, { message: "Please enter a valid account number." }),
  bankName: z.string().min(2, { message: "Bank name is required." }),
  routingNumber: z.string().min(5, { message: "Please enter a valid routing number." }),
});

export default function PaymentDetailsCard() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [hasPaymentInfo, setHasPaymentInfo] = useState(false);
  const [stripeAccountId, setStripeAccountId] = useState<string | null>(null);
  const [stripeAccountStatus, setStripeAccountStatus] = useState<string>('not_connected');
  const [currentAccountNumber, setCurrentAccountNumber] = useState<string>('');
  const [currentRoutingNumber, setCurrentRoutingNumber] = useState<string>('');
  
  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      accountName: "",
      accountNumber: "",
      bankName: "",
      routingNumber: "",
    },
  });
  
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
        const paymentDetails = data as SalonPaymentDetails;
        // Save the full account number securely (but hidden from UI)
        setCurrentAccountNumber(paymentDetails.account_number);
        setCurrentRoutingNumber(paymentDetails.routing_number);
        
        // Securely display only the last 4 digits of sensitive information
        form.setValue('accountName', paymentDetails.account_name);
        form.setValue('accountNumber', '•••••' + paymentDetails.account_number.slice(-4));
        form.setValue('bankName', paymentDetails.bank_name);
        form.setValue('routingNumber', '•••••' + paymentDetails.routing_number.slice(-4));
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

  // Helper function to get the current account number (for updates)
  const getCurrentAccountNumber = async () => {
    // If not masked (i.e., a new value entered by user), return the form value
    const formValue = form.getValues('accountNumber');
    if (!formValue.includes('•')) {
      return formValue;
    }
    // Otherwise return the stored full value
    return currentAccountNumber;
  };

  // Helper function to get the current routing number (for updates)
  const getCurrentRoutingNumber = async () => {
    // If not masked (i.e., a new value entered by user), return the form value
    const formValue = form.getValues('routingNumber');
    if (!formValue.includes('•')) {
      return formValue;
    }
    // Otherwise return the stored full value
    return currentRoutingNumber;
  };
  
  // Save payment details
  const onSubmit = async (values: z.infer<typeof paymentSchema>) => {
    try {
      setIsLoading(true);
      
      // Use the helper functions to get the correct values
      const accountNumber = await getCurrentAccountNumber();
      const routingNumber = await getCurrentRoutingNumber();
      
      // Upsert payment details
      const { error } = await supabase
        .from('salon_payment_details')
        .upsert({
          user_id: profile?.id as string,
          account_name: values.accountName,
          account_number: accountNumber,
          bank_name: values.bankName,
          routing_number: routingNumber,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id'
        });
      
      if (error) {
        throw new Error(error.message);
      }
      
      toast({
        title: "Payment details saved",
        description: "Your payment details have been updated successfully.",
      });
      
      setHasPaymentInfo(true);
      fetchPaymentDetails(); // Refresh data
      
    } catch (err) {
      console.error('Error saving payment details:', err);
      toast({
        title: "Error saving details",
        description: "There was a problem updating your payment information.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle connecting to Stripe
  const handleConnectStripe = async () => {
    try {
      setIsLoading(true);
      console.log("Starting Stripe Connect process");
      
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        throw new Error("User not authenticated");
      }
      
      console.log("Calling create-connect-account edge function");
      const { data, error } = await supabase.functions.invoke("create-connect-account", {
        body: {
          userId: profile?.id,
          email: userData.user.email,
          name: profile?.full_name || 'Salon Owner',
          redirectUrl: `${window.location.origin}/salon-owner-dashboard`,
        },
      });
      
      console.log("Edge function response:", { data, error });
      
      if (error) {
        throw new Error(error.message);
      }
      
      if (!data || !data.accountId || !data.accountLinkUrl) {
        throw new Error("Invalid response from Stripe Connect: Missing account data");
      }
      
      // Save the Stripe account ID to the database
      console.log("Saving Stripe account ID to database:", data.accountId);
      const { error: upsertError } = await supabase
        .from('salon_payment_details')
        .upsert({
          user_id: profile?.id as string,
          stripe_account_id: data.accountId,
          stripe_account_status: 'pending',
          account_name: form.getValues('accountName') || 'Default Account',
          account_number: await getCurrentAccountNumber() || '000000000000', 
          bank_name: form.getValues('bankName') || 'Default Bank',
          routing_number: await getCurrentRoutingNumber() || '000000000',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });
      
      if (upsertError) {
        console.error("Error saving Stripe account ID:", upsertError);
        throw new Error(upsertError.message);
      }
      
      console.log("Redirecting to Stripe Connect onboarding:", data.accountLinkUrl);
      // Redirect to Stripe Connect onboarding
      window.location.href = data.accountLinkUrl;
      
    } catch (err) {
      console.error('Error connecting to Stripe:', err);
      toast({
        title: "Connection error",
        description: "Failed to connect with Stripe. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Enhanced check Stripe status function with better error handling
  const checkStripeStatus = async () => {
    try {
      if (!stripeAccountId) {
        toast({
          title: "No Stripe account",
          description: "You need to connect to Stripe first.",
          variant: "destructive",
        });
        return;
      }
      
      setIsLoading(true);
      console.log("Checking Stripe account status for:", stripeAccountId);
      
      const { data, error } = await supabase.functions.invoke("check-connect-account", {
        body: {
          accountId: stripeAccountId,
        },
      });
      
      console.log("Stripe status check response:", { data, error });
      
      if (error) {
        throw new Error(error.message);
      }
      
      setStripeAccountStatus(data.status);
      
      // Update the status in the database
      const { error: updateError } = await supabase
        .from('salon_payment_details')
        .update({
          stripe_account_status: data.status,
        } as Partial<SalonPaymentDetails>)
        .eq('user_id', profile?.id);
      
      if (updateError) {
        console.error('Error updating Stripe status:', updateError);
      }
      
      toast({
        title: "Status updated",
        description: `Your Stripe account status: ${data.status}`,
      });
      
    } catch (err) {
      console.error('Error checking Stripe status:', err);
      toast({
        title: "Status check failed",
        description: "Could not check your Stripe account status.",
        variant: "destructive",
      });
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
        {/* Stripe Connect integration section */}
        <div className="mb-6">
          {stripeAccountId ? (
            <Alert className={`mb-4 ${stripeAccountStatus === 'active' ? 'bg-green-50 border-green-100' : 'bg-amber-50 border-amber-100'}`}>
              {stripeAccountStatus === 'active' ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-amber-500" />
              )}
              <AlertDescription className="flex justify-between items-center">
                <span>
                  {stripeAccountStatus === 'active' 
                    ? 'Your Stripe account is active and ready to receive payments.' 
                    : 'Your Stripe Connect account is pending setup. Complete onboarding to receive payments automatically.'}
                </span>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={checkStripeStatus}
                    disabled={isLoading}
                  >
                    Check Status
                  </Button>
                  {stripeAccountStatus !== 'active' && (
                    <Button 
                      size="sm" 
                      onClick={handleConnectStripe}
                      disabled={isLoading}
                    >
                      Complete Setup
                    </Button>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="mb-4 bg-blue-50 border-blue-100">
              <AlertCircle className="h-4 w-4 text-blue-500" />
              <AlertDescription className="flex justify-between items-center">
                <span>Connect with Stripe for automatic payouts and detailed payment analytics.</span>
                <Button 
                  size="sm" 
                  onClick={handleConnectStripe}
                  disabled={isLoading}
                >
                  Connect with Stripe 
                  <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </div>
        
        {/* Payment details form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="accountName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Holder Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter account name" 
                      {...field} 
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="accountNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Number</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter account number" 
                      {...field} 
                      disabled={isLoading}
                      onChange={(e) => {
                        // If the user is editing a masked value, clear it first
                        if (field.value.includes('•') && e.target.value !== field.value) {
                          field.onChange('');
                          setTimeout(() => {
                            e.target.value = e.target.value.replace(/[^\d]/g, '');
                            field.onChange(e);
                          }, 0);
                        } else {
                          // Normal handling - numbers only
                          e.target.value = e.target.value.replace(/[^\d]/g, '');
                          field.onChange(e);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="bankName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter bank name" 
                      {...field} 
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="routingNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Routing Number</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter routing number" 
                      {...field} 
                      disabled={isLoading}
                      onChange={(e) => {
                        // If the user is editing a masked value, clear it first
                        if (field.value.includes('•') && e.target.value !== field.value) {
                          field.onChange('');
                          setTimeout(() => {
                            e.target.value = e.target.value.replace(/[^\d]/g, '');
                            field.onChange(e);
                          }, 0);
                        } else {
                          // Normal handling - numbers only
                          e.target.value = e.target.value.replace(/[^\d]/g, '');
                          field.onChange(e);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button 
              type="submit" 
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : hasPaymentInfo ? 'Update Payment Details' : 'Save Payment Details'}
            </Button>
          </form>
        </Form>
      </CardContent>
      
      <CardFooter className="text-xs text-muted-foreground">
        <p>Your payment details are securely stored and used only for booking payments.</p>
      </CardFooter>
    </Card>
  );
}
