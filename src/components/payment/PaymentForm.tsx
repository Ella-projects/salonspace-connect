
import React from 'react';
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
    <PaymentCard 
      amount={amount} 
      description={description} 
      onSuccess={onSuccess} 
      onCancel={onCancel} 
    />
  );
};

export default PaymentForm;
