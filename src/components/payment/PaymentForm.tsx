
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
    <div className="w-full max-w-md mx-auto">
      <PaymentCard 
        amount={amount} 
        description={description} 
        onSuccess={onSuccess} 
        onCancel={onCancel} 
      />
    </div>
  );
};

export default PaymentForm;
