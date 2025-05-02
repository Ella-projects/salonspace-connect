
import React from 'react';
import PaymentCard from './PaymentCard';

interface PaymentFormProps {
  amount: number;
  description: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  salonId?: string;
  salonOwnerId?: string;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ 
  amount, 
  description, 
  onSuccess, 
  onCancel,
  salonId,
  salonOwnerId
}) => {
  return (
    <div className="w-full max-w-md mx-auto">
      <PaymentCard 
        amount={amount} 
        description={description} 
        onSuccess={onSuccess} 
        onCancel={onCancel}
        salonId={salonId}
        salonOwnerId={salonOwnerId}
      />
    </div>
  );
};

export default PaymentForm;
