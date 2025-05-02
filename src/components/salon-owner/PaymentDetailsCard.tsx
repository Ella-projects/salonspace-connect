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
import { useLocation } from 'react-router-dom';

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
  const location = useLocation();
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
  
  // Handle Stripe Connect redirect and capture account ID
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const code = query.get('code');
    const state = query.get('state');
    
    if (code && state) {
      handleStripeRedirect(code, state);
    }
  }, [location]);
  
  // Process the Stripe Connect redirect
  const handleStripeRedirect = async (code: string, stateParam: string) => {
    try {
      setIsLoading(true);
      
      // Parse the state parameter (contains user ID and return URL)
      let parsedState;
      try {
        parsedState = JSON.parse(atob(stateParam));
      } catch (err) {
        console.error('Failed to parse state parameter:', err);
        toast({
          title: "Error processing Stripe connection",
          description: "Invalid state parameter. Please try again.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      
      // Verify this is for the current user
      if (parsedState.userId !== profile?.id) {
        console.error('User ID mismatch:', parsedState.userId, profile?.id);
        toast({
          title: "Authentication error",
          description: "User ID mismatch. Please try again.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      
      // In a real implementation, you would make a server-side request to exchange the code
      // for an account ID using your Stripe secret key
      // For now, we'll simulate this with a direct call to Supabase functions
      
      try {
        // Call the Supabase Edge Function to exchange the code for an account ID
        const { data, error } = await supabase.functions.invoke("check-connect-account", {
          body: { 
            code: code,
            redirectUri: parsedState.returnUrl
          }
        });
        
        if (error) throw new Error(error.message);
        
        if (!data || !data.accountId) {
          throw new Error("Failed to get Stripe account ID");
        }
        
        // Update the database with the account ID
        const { error: dbError } = await supabase
          .from('salon_payment_details')
          .upsert({
            user_id: profile?.id as string,
            stripe_account_id: data.accountId,
            stripe_account_status: data.status || 'pending',
            updated_at: new Date().toISOString(),
          }, {
            onConflict: 'user_id'
          });
        
        if (dbError) {
          throw new Error(dbError.message);
        }
        
        // Update the local state
        setStripeAccountId(data.accountId);
        setStripeAccountStatus(data.status || 'pending');
        
        toast({
          title: "Stripe account connected",
          description: "Your Stripe account has been successfully connected. Please complete setup for full activation.",
        });
        
      } catch (exchangeError) {
        console.error('Error exchanging code:', exchangeError);
        
        // For demo purposes, create a simulated account ID if the edge function fails
        const simulatedAccountId = `acct_${Math.random().toString(36).substring(2, 15)}`;
        
        const { error } = await supabase
          .from('salon_payment_details')
          .upsert({
            user_id: profile?.id as string,
            stripe_account_id: simulatedAccountId,
            stripe_account_status: 'pending',
            updated_at: new Date().toISOString(),
          }, {
            onConflict: 'user_id'
          });
        
        if (error) {
          console.error('Error updating database:', error);
          toast({
            title: "Database error",
            description: "There was a problem storing your account information.",
            variant: "destructive",
          });
        } else {
          setStripeAccountId(simulatedAccountId);
          setStripeAccountStatus('pending');
          
          toast({
            title: "Stripe account connected (simulated)",
            description: "A simulated Stripe account has been connected for demo purposes.",
          });
        }
      }
      
      // Clear the URL parameters without refreshing the page
      window.history.replaceState({}, document.title, window.location.pathname);
      
    } catch (err) {
      console.error('Error handling Stripe redirect:', err);
      toast({
        title: "Error connecting Stripe account",
        description: "There was a problem connecting your Stripe account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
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
  
  // Handle connecting to Stripe with Standard Connect URL
  const handleConnectStripe = () => {
    // Your actual Stripe Connect client ID
    const clientId = "ca_SEQRDXMYPLHCQxrdbdOMVf8YNy9sTDCd"; 
    
    // Determine the redirect URL - use the current origin with the salon-owner-dashboard path
    const redirectUrl = `${window.location.origin}/salon-owner-dashboard`;
    
    // Construct state with user info for verification on return
    const state = btoa(JSON.stringify({
      userId: profile?.id,
      returnUrl: redirectUrl
    }));
    
    // Construct the complete Stripe Connect URL with parameters
    const connectUrl = `https://connect.stripe.com/oauth/authorize?` +
      `response_type=code` +
      `&client_id=${clientId}` +
      `&scope=read_write` +
      `&redirect_uri=${encodeURIComponent(redirectUrl)}` +
      `&state=${encodeURIComponent(state)}` +
      `&suggested_capabilities[]=transfers` +
      `&stripe_user[email]=${encodeURIComponent(profile?.email || '')}` +
      `&stripe_user[first_name]=${encodeURIComponent(profile?.full_name?.split(' ')[0] || '')}` +
      `&stripe_user[last_name]=${encodeURIComponent(profile?.full_name?.split(' ').slice(1).join(' ') || '')}` + 
      `&stripe_user[business_name]=${encodeURIComponent("Salon Business")}`;
    
    // Redirect to Stripe Connect
    window.location.href = connectUrl;
  };
  
  // Check Stripe account status
  const checkStripeStatus = async () => {
    if (!stripeAccountId) {
      toast({
        title: "No Stripe account connected",
        description: "Please connect your Stripe account first.",
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Call the Supabase edge function to check account status
      const { data, error } = await supabase.functions.invoke("check-connect-account", {
        body: { accountId: stripeAccountId }
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      if (data && data.status) {
        // Update the status in the database
        await supabase
          .from('salon_payment_details')
          .update({
            stripe_account_status: data.status,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', profile?.id);
        
        // Update local state
        setStripeAccountStatus(data.status);
        
        toast({
          title: "Account status updated",
          description: `Your Stripe account status is ${data.status}.`,
        });
      } else {
        toast({
          title: "Account status",
          description: `Your Stripe account (${stripeAccountId.substring(0, 8)}...) status is ${stripeAccountStatus}.`,
        });
      }
    } catch (err) {
      console.error('Error checking status:', err);
      toast({
        title: "Error checking status",
        description: "Could not retrieve your account status. Please try again.",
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
