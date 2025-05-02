import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const paymentSchema = z.object({
  accountName: z.string().min(2, { message: "Name must be at least 2 characters." }),
  accountNumber: z.string().min(5, { message: "Please enter a valid account number." }),
  bankName: z.string().min(2, { message: "Bank name is required." }),
  routingNumber: z.string().min(5, { message: "Please enter a valid routing number." }),
});

interface BankDetailsFormProps {
  profile: any; // Using any to match the existing code
  hasPaymentInfo: boolean;
  setHasPaymentInfo: (value: boolean) => void;
  currentAccountNumber: string;
  setCurrentAccountNumber: (value: string) => void;
  currentRoutingNumber: string; 
  setCurrentRoutingNumber: (value: string) => void;
  isLoading: boolean;
  setIsLoading: (value: boolean) => void;
  fetchPaymentDetails: () => void;
}

const BankDetailsForm: React.FC<BankDetailsFormProps> = ({
  profile,
  hasPaymentInfo,
  setHasPaymentInfo,
  currentAccountNumber,
  setCurrentAccountNumber,
  currentRoutingNumber,
  setCurrentRoutingNumber,
  isLoading,
  setIsLoading,
  fetchPaymentDetails
}) => {
  const { toast } = useToast();
  
  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      accountName: "",
      accountNumber: "",
      bankName: "",
      routingNumber: "",
    },
  });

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

  return (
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
  );
};

export default BankDetailsForm;
