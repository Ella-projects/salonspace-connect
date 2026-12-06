-- What the cancel-booking function needs to refund a booking, and a record of what it did.
-- Browsers can read these columns but only the server can write bookings.

alter table public.bookings
  add column payment_intent_id text,
  add column cancelled_by text check (cancelled_by in ('hairdresser', 'salon')),
  add column cancelled_at timestamptz,
  add column refund_amount integer check (refund_amount >= 0); -- pence returned to the hairdresser
