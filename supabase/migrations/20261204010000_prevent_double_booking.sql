-- A salon takes at most `spaces` bookings on any one day.

create function public.dates_available(p_salon_id uuid, p_from date, p_to date) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (
    select 1
    from public.salons s
    cross join generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') as d(day)
    where s.id = p_salon_id
      and (
        select count(*) from public.bookings b
        where b.salon_id = s.id
          and b.status <> 'cancelled'
          and d.day::date between b.booking_date and coalesce(b.booking_date_to, b.booking_date)
      ) >= s.spaces
  );
$$;

create or replace function public.create_booking(
  p_salon_id uuid,
  p_hairdresser_id uuid,
  p_booking_date date,
  p_booking_time time,
  p_payment_amount integer,
  p_reference text,
  p_booking_date_to date default null
) returns setof public.bookings
language plpgsql security definer set search_path = '' as $$
begin
  -- One booking at a time per salon, so two payments cannot both take the last space
  perform 1 from public.salons where id = p_salon_id for update;

  -- A repeat delivery of the same payment is not a clash with itself
  return query select * from public.bookings where reference = p_reference;
  if found then
    return;
  end if;

  if not public.dates_available(p_salon_id, p_booking_date, coalesce(p_booking_date_to, p_booking_date)) then
    raise exception 'SALON_FULL';
  end if;

  return query
    insert into public.bookings
      (salon_id, hairdresser_id, booking_date, booking_date_to, booking_time, payment_amount, reference)
    values
      (p_salon_id, p_hairdresser_id, p_booking_date, p_booking_date_to, p_booking_time, p_payment_amount, p_reference)
    returning *;
end $$;

-- Server only
revoke execute on function public.dates_available(uuid, date, date) from public, anon, authenticated;
grant execute on function public.dates_available(uuid, date, date) to service_role;
