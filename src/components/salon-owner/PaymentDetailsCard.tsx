
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CreditCard, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Define the interface for the payment details that includes Stripe fields
interface SalonPaymentDetails {
  account_name: string;
  account_number: string;
  bank_name: string;
  routing_number: string;
  user_id: string;
  id: string;
  created_at: string;
  updated_at: string;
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

type PaymentFormValues = z.infer<typeof paymentSchema>;

export default function PaymentDetailsCard() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [hasPaymentInfo, setHasPaymentInfo] = useState(false);
  const [isCreatingStripeAccount, setIsCreatingStripeAccount] = useState(false);
  const [stripeAccountStatus, setStripeAccountStatus] = useState<string | null>(null);
  const [stripeAccountId, setStripeAccountId] = useState<string | null>(null);
  const [stripeOnboardingUrl, setStripeOnboardingUrl] = useState<string | null>(null);

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      accountName: "",
      accountNumber: "",
      bankName: "",
      routingNumber: "",
    },
  });

  // Fetch existing payment details
  useEffect(() => {
    async function fetchPaymentDetails() {
      if (!profile?.id) return;
      
      try {
        const { data, error } = await supabase
          .from('salon_payment_details')
          .select('*')
          .eq('user_id', profile.id)
          .single();
        
        if (error) {
          console.error('Error fetching payment details:', error);
          return;
        }
        
        if (data) {
          const paymentDetails = data as SalonPaymentDetails;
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
        console.error('Unexpected error fetching payment details:', err);
      }
    }
    
    fetchPaymentDetails();
  }, [profile, form]);

  const onSubmit = async (values: PaymentFormValues) => {
    if (!profile?.id) {
      toast({
        title: "Authentication required",
        description: "Please log in to save your payment details.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSaving(true);
    
    try {
      // If account number or routing number starts with dots, it means we're not updating those fields
      const dataToUpdate = {
        user_id: profile.id,
        account_name: values.accountName,
        account_number: values.accountNumber.startsWith('•••••') 
          ? await getCurrentAccountNumber() 
          : values.accountNumber,
        bank_name: values.bankName,
        routing_number: values.routingNumber.startsWith('•••••')
          ? await getCurrentRoutingNumber()
          : values.routingNumber,
      };
      
      // Check if record exists and update or insert accordingly
      const { data: existingData } = await supabase
        .from('salon_payment_details')
        .select('id')
        .eq('user_id', profile.id)
        .single();
      
      let operation;
      if (existingData) {
        operation = supabase
          .from('salon_payment_details')
          .update({
            account_name: dataToUpdate.account_name,
            account_number: dataToUpdate.account_number,
            bank_name: dataToUpdate.bank_name,
            routing_number: dataToUpdate.routing_number,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', profile.id);
      } else {
        operation = supabase
          .from('salon_payment_details')
          .insert([dataToUpdate]);
      }
      
      const { error } = await operation;
      
      if (error) {
        throw error;
      }
      
      toast({
        title: "Payment details saved",
        description: "Your payment information has been securely stored.",
      });
      
      setHasPaymentInfo(true);
      
      // If we don't have a Stripe account yet, suggest creating one
      if (!stripeAccountId) {
        toast({
          title: "Set up Stripe Connect",
          description: "To receive payments faster, we recommend setting up Stripe Connect.",
        });
      }
    } catch (error) {
      console.error('Error saving payment details:', error);
      toast({
        title: "Error saving payment details",
        description: "There was a problem saving your payment information. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const createStripeConnectAccount = async () => {
    if (!profile?.id) {
      toast({
        title: "Authentication required",
        description: "Please log in to set up Stripe Connect.",
        variant: "destructive",
      });
      return;
    }
    
    setIsCreatingStripeAccount(true);
    
    try {
      // Call the edge function to create a Stripe Connect account
      const { data, error } = await supabase.functions.invoke("create-connect-account", {
        body: {
          userId: profile.id,
          email: profile.email,
          name: profile.full_name,
          redirectUrl: window.location.origin + "/salon-owner?setupComplete=true"
        },
      });
      
      if (error || !data?.accountLinkUrl) {
        throw new Error(error?.message || "Failed to create Stripe Connect account");
      }
      
      // Set the onboarding URL
      setStripeOnboardingUrl(data.accountLinkUrl);
      setStripeAccountId(data.accountId);
      setStripeAccountStatus('pending');
      
      // Save the Stripe account ID to the database
      await supabase
        .from('salon_payment_details')
        .upsert({
          user_id: profile.id,
          stripe_account_id: data.accountId,
          stripe_account_status: 'pending',
          account_name: form.getValues('accountName') || 'Default Account',
          account_number: await getCurrentAccountNumber() || '000000000000', 
          bank_name: form.getValues('bankName') || 'Default Bank',
          routing_number: await getCurrentRoutingNumber() || '000000000',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });
      
      toast({
        title: "Stripe Connect account created",
        description: "Please complete the onboarding process to start receiving payments.",
      });
    } catch (error) {
      console.error('Error creating Stripe Connect account:', error);
      toast({
        title: "Error setting up Stripe Connect",
        description: "There was a problem setting up your Stripe Connect account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingStripeAccount(false);
    }
  };
  
  // Helper function to get the current account number from the database
  const getCurrentAccountNumber = async (): Promise<string> => {
    if (!profile?.id) return "";
    const { data } = await supabase
      .from('salon_payment_details')
      .select('account_number')
      .eq('user_id', profile.id)
      .single();
    return data?.account_number || "";
  };
  
  // Helper function to get the current routing number from the database
  const getCurrentRoutingNumber = async (): Promise<string> => {
    if (!profile?.id) return "";
    const { data } = await supabase
      .from('salon_payment_details')
      .select('routing_number')
      .eq('user_id', profile.id)
      .single();
    return data?.routing_number || "";
  };
  
  // Open Stripe Connect onboarding in a new window
  const handleStripeOnboarding = () => {
    if (stripeOnboardingUrl) {
      window.open(stripeOnboardingUrl, '_blank');
    } else {
      createStripeConnectAccount();
    }
  };
  
  // Check if we have an active URL query parameter for Stripe onboarding completion
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const setupComplete = queryParams.get('setupComplete');
    
    if (setupComplete === 'true' && stripeAccountId) {
      // User has completed onboarding, check status
      const checkAccountStatus = async () => {
        try {
          const { data, error } = await supabase.functions.invoke("check-connect-account", {
            body: { accountId: stripeAccountId },
          });
          
          if (!error && data?.status) {
            setStripeAccountStatus(data.status);
            
            // Update status in the database
            await supabase
              .from('salon_payment_details')
              .update({
                stripe_account_status: data.status,
                updated_at: new Date().toISOString(),
              })
              .eq('user_id', profile?.id);
            
            if (data.status === 'active') {
              toast({
                title: "Stripe Connect setup complete",
                description: "Your account is now ready to receive payments.",
              });
            }
          }
        } catch (err) {
          console.error('Error checking Stripe Connect account status:', err);
        }
      };
      
      checkAccountStatus();
      
      // Remove the query parameter
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, [stripeAccountId, profile?.id, toast]);

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2 mb-2">
          <CreditCard className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Payment Details</CardTitle>
        </div>
        <CardDescription>
          Add your payment information to receive payments when hairdressers book your salon
        </CardDescription>
      </CardHeader>
      <CardContent>
        {hasPaymentInfo && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30 rounded-md flex items-start gap-2">
            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-green-700 dark:text-green-300">
              Your payment information is set up. You'll receive payments automatically when bookings are made.
            </p>
          </div>
        )}
        
        {/* Stripe Connect Status */}
        {stripeAccountId && (
          <div className={`mb-4 p-3 ${
            stripeAccountStatus === 'active' 
              ? 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30' 
              : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-100 dark:border-yellow-900/30'
          } border rounded-md`}>
            <div className="flex items-start gap-2">
              {stripeAccountStatus === 'active' ? (
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <p className="text-sm font-medium">
                  Stripe Connect: {stripeAccountStatus === 'active' ? 'Ready' : 'Pending Setup'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stripeAccountStatus === 'active' 
                    ? 'Your Stripe account is connected and ready to receive payments.' 
                    : 'Please complete your Stripe onboarding to enable direct payments.'}
                </p>
                {stripeAccountStatus !== 'active' && (
                  <Button 
                    variant="link" 
                    className="h-auto p-0 text-xs text-blue-600 dark:text-blue-400 mt-2"
                    onClick={handleStripeOnboarding}
                    disabled={isCreatingStripeAccount}
                  >
                    {isCreatingStripeAccount ? 'Setting up...' : 'Complete Stripe Setup'} <ExternalLink className="h-3 w-3 ml-1" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Stripe Connect Setup Button (if no account yet) */}
        {!stripeAccountId && hasPaymentInfo && (
          <Alert className="mb-4 bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30">
            <div className="flex items-start space-x-2">
              <CreditCard className="h-5 w-5 text-blue-500 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-sm">Fast payouts with Stripe Connect</h4>
                <AlertDescription className="text-xs mt-1 mb-2">
                  Set up Stripe Connect to receive payments directly to your bank account with faster processing times.
                </AlertDescription>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-blue-200 text-blue-700 hover:bg-blue-50"
                  onClick={createStripeConnectAccount}
                  disabled={isCreatingStripeAccount}
                >
                  {isCreatingStripeAccount ? 'Setting up...' : 'Set Up Stripe Connect'}
                </Button>
              </div>
            </div>
          </Alert>
        )}
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="accountName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Holder Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="bankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Bank of America" {...field} />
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
                      <Input placeholder="123456789" type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="accountNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Number</FormLabel>
                  <FormControl>
                    <Input placeholder="123456789012" type="text" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="pt-2">
              <Button type="submit" disabled={isSaving} className="w-full">
                {isSaving ? "Saving..." : "Save Payment Details"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
