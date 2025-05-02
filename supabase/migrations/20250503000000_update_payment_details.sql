
-- Add Stripe Connect fields to salon_payment_details
ALTER TABLE salon_payment_details 
ADD COLUMN IF NOT EXISTS stripe_customer_id text,
ADD COLUMN IF NOT EXISTS stripe_account_id text,
ADD COLUMN IF NOT EXISTS stripe_account_status text DEFAULT 'pending';

-- Add transfer details to bookings
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS payment_transfer_id text,
ADD COLUMN IF NOT EXISTS payment_transfer_status text;
