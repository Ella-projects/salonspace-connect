-- Stops two deliveries of one Stripe event creating two bookings.
-- Fails if duplicate references already exist; find them with:
--   SELECT reference, count(*) FROM bookings GROUP BY reference HAVING count(*) > 1;
CREATE UNIQUE INDEX IF NOT EXISTS bookings_reference_unique ON bookings (reference);
