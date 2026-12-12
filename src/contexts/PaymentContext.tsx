
import React, { createContext, useContext, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { createPaymentSession } from '@/lib/stripe';
import { Stripe } from '@stripe/stripe-js';

interface PaymentContextType {
  initiatePayment: (
    amount: number, 
    description: string, 
    salonId?: string,
    salonOwnerId?: string,
    dateRange?: {
      from?: string;
      to?: string;
      dayCount?: number;
      repeatWeeks?: number;
      startHour?: number;
      endHour?: number;
    }
  ) => Promise<void>;
  isProcessing: boolean;
  clearPaymentState: () => void;
}

const PaymentContext = createContext<PaymentContextType>({
  initiatePayment: async () => {},
  isProcessing: false,
  clearPaymentState: () => {}
});

export const usePayment = () => useContext(PaymentContext);

export const PaymentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleError = (error: unknown) => {
    console.error('Payment initiation error:', error);
    
    // Extract error message
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'An unexpected error occurred during payment initialization';
    
    toast({
      title: 'Payment Error',
      description: `Couldn't process payment: ${errorMessage}`,
      variant: 'destructive'
    });
    
    setIsProcessing(false);
  };

  const initiatePayment = async (
    amount: number, 
    description: string, 
    salonId?: string,
    salonOwnerId?: string,
    dateRange?: {
      from?: string;
      to?: string;
      dayCount?: number;
      repeatWeeks?: number;
      startHour?: number;
      endHour?: number;
    }
  ) => {
    try {
      setIsProcessing(true);
      
      // Basic validation
      if (!amount || amount <= 0) {
        throw new Error('Invalid payment amount');
      }
      
      if (salonId && salonOwnerId) {
        console.log(`Creating payment session for direct charge to salon ${salonId} owned by ${salonOwnerId}`);
        console.log('Date range information:', dateRange);
        
        const baseUrl = window.location.origin;
        const successUrl = `${baseUrl}/payment/success`;
        const cancelUrl = `${baseUrl}/payment/cancel`;
        
        const result = await createPaymentSession({
          salonId,
          description,
          successUrl,
          cancelUrl,
          dateRange
        });
        
        if (!result?.url) {
          throw new Error('No checkout URL returned');
        }
        
        console.log('Payment session created successfully, redirecting to:', result.url.substring(0, 50) + '...');
        
        // Redirect to the Stripe checkout
        window.location.href = result.url;
      } else {
        throw new Error('Missing salon or owner information');
      }
    } catch (error) {
      handleError(error);
    }
  };

  const clearPaymentState = () => {
    setIsProcessing(false);
  };

  return (
    <PaymentContext.Provider value={{ initiatePayment, isProcessing, clearPaymentState }}>
      {children}
    </PaymentContext.Provider>
  );
};
