-- Only server functions may write payment details. Owners can still read their own,
-- so they cannot mark themselves active or point at someone else's Stripe account.
revoke insert, update, delete on public.salon_payment_details from anon, authenticated;

drop policy "own payment details" on public.salon_payment_details;
create policy "read own payment details" on public.salon_payment_details
  for select to authenticated using (user_id = auth.uid());
