
import React from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { stripePromise } from '@/lib/stripe';
import PaymentCard from './PaymentCard';

interface PaymentFormProps {
  amount: number;
  description: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ 
  amount, 
  description, 
  onSuccess, 
  onCancel 
}) => {
  return (
    <Elements stripe={stripePromise}>
      <PaymentCard 
        amount={amount} 
        description={description} 
        onSuccess={onSuccess} 
        onCancel={onCancel} 
      />
    </Elements>
  );
};

export default PaymentForm;
