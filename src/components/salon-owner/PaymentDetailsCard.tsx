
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
import { CreditCard, CheckCircle, AlertCircle } from "lucide-react";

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
        // Use type assertion to bypass type checking until the generated types are updated
        const { data, error } = await (supabase as any)
          .from('salon_payment_details')
          .select('*')
          .eq('user_id', profile.id)
          .single();
        
        if (error) {
          console.error('Error fetching payment details:', error);
          return;
        }
        
        if (data) {
          // Securely display only the last 4 digits of sensitive information
          form.setValue('accountName', data.account_name);
          form.setValue('accountNumber', '•••••' + data.account_number.slice(-4));
          form.setValue('bankName', data.bank_name);
          form.setValue('routingNumber', '•••••' + data.routing_number.slice(-4));
          setHasPaymentInfo(true);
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
      // Use type assertion to bypass type checking until the generated types are updated
      const { data: existingData } = await (supabase as any)
        .from('salon_payment_details')
        .select('id')
        .eq('user_id', profile.id)
        .single();
      
      let operation;
      if (existingData) {
        operation = (supabase as any)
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
        operation = (supabase as any)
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
  
  // Helper function to get the current account number from the database
  const getCurrentAccountNumber = async (): Promise<string> => {
    if (!profile?.id) return "";
    const { data } = await (supabase as any)
      .from('salon_payment_details')
      .select('account_number')
      .eq('user_id', profile.id)
      .single();
    return data?.account_number || "";
  };
  
  // Helper function to get the current routing number from the database
  const getCurrentRoutingNumber = async (): Promise<string> => {
    if (!profile?.id) return "";
    const { data } = await (supabase as any)
      .from('salon_payment_details')
      .select('routing_number')
      .eq('user_id', profile.id)
      .single();
    return data?.routing_number || "";
  };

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
