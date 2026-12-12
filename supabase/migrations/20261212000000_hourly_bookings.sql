-- Hourly bookings. A salon can offer a rate per hour inside opening hours; a booking is one
-- day with a start and an end hour (24 hour clock, UK time). A chair is busy for the hours
-- of an hourly booking, or the whole day for a day booking, and a salon never has more
-- chairs in use at once than it has spaces.

alter table public.salons
  add column hourly_rate integer check (hourly_rate > 0), -- pence per hour
  add column open_hour smallint check (open_hour between 0 and 23),
  add column close_hour smallint check (close_hour between 1 and 24),
  add constraint salons_hours_make_sense check (
    (hourly_rate is null and open_hour is null and close_hour is null)
    or (hourly_rate is not null and open_hour is not null and close_hour is not null and open_hour < close_hour)
  );

alter table public.bookings
  add column start_hour smallint check (start_hour between 0 and 23),
  add column end_hour smallint check (end_hour between 1 and 24),
  add constraint bookings_hours_make_sense check (
    (start_hour is null and end_hour is null)
    or (start_hour is not null and end_hour is not null and start_hour < end_hour and booking_date_to is null)
  );

-- Chairs in use at one hour of one day
create function public.chairs_in_use(p_salon_id uuid, p_day date, p_hour integer) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer
  from public.bookings b
  where b.salon_id = p_salon_id
    and b.status <> 'cancelled'
    and (
      (b.start_hour is null and p_day between b.booking_date and coalesce(b.booking_date_to, b.booking_date))
      or (b.start_hour is not null and b.booking_date = p_day and p_hour >= b.start_hour and p_hour < b.end_hour)
    );
$$;

-- Can a booking for the whole of each day from p_from to p_to be taken? Day bookings need a
-- chair free at every hour, so hourly bookings count too.
create or replace function public.dates_available(p_salon_id uuid, p_from date, p_to date) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (
    select 1
    from public.salons s
    cross join generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') as d(day)
    cross join generate_series(0, 23) as h(hour)
    where s.id = p_salon_id
      and public.chairs_in_use(s.id, d.day::date, h.hour) >= s.spaces
  );
$$;

-- Can hours p_start up to p_end (exclusive) on one day be taken?
create function public.hours_available(p_salon_id uuid, p_day date, p_start integer, p_end integer) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (
    select 1
    from public.salons s
    cross join generate_series(p_start, p_end - 1) as h(hour)
    where s.id = p_salon_id
      and public.chairs_in_use(s.id, p_day, h.hour) >= s.spaces
  );
$$;

-- The hours of one day with no chair left, so the booking form can grey them out
create function public.taken_hours(p_salon_id uuid, p_day date) returns setof integer
language sql stable security definer set search_path = '' as $$
  select h.hour
  from public.salons s
  cross join generate_series(0, 23) as h(hour)
  where s.id = p_salon_id
    and public.chairs_in_use(s.id, p_day, h.hour) >= s.spaces
  order by 1;
$$;

-- Days a whole-day booking cannot be taken, for the day pickers
create or replace function public.full_days(p_salon_id uuid, p_from date, p_to date) returns setof date
language sql stable security definer set search_path = '' as $$
  select d.day::date
  from generate_series(p_from::timestamp, least(p_to, p_from + 365)::timestamp, interval '1 day') as d(day)
  where exists (select 1 from public.salons where id = p_salon_id)
    and not public.dates_available(p_salon_id, d.day::date, d.day::date)
  order by 1;
$$;

-- All or nothing: SALON_FULL when a chair is not free for every hour, BAD_HOURS when the hours
-- are outside the salon's opening hours or the salon does not take hourly bookings.
-- Only the stripe-webhook function (service role) may call this.
create function public.create_hourly_booking(
  p_salon_id uuid,
  p_hairdresser_id uuid,
  p_day date,
  p_start_hour integer,
  p_end_hour integer,
  p_payment_amount integer,
  p_service_fee integer,
  p_reference text,
  p_payment_intent text
) returns setof public.bookings
language plpgsql security definer set search_path = '' as $$
declare
  the_salon public.salons;
begin
  -- One booking at a time per salon, so two payments cannot both take the last chair
  select * into the_salon from public.salons where id = p_salon_id for update;

  -- A repeat delivery of the same payment returns what was already booked
  return query select * from public.bookings where reference = p_reference;
  if found then
    return;
  end if;

  if the_salon.hourly_rate is null
     or p_start_hour < the_salon.open_hour or p_end_hour > the_salon.close_hour
     or p_start_hour >= p_end_hour then
    raise exception 'BAD_HOURS';
  end if;

  if not public.hours_available(p_salon_id, p_day, p_start_hour, p_end_hour) then
    raise exception 'SALON_FULL';
  end if;

  return query
    insert into public.bookings
      (salon_id, hairdresser_id, booking_date, start_hour, end_hour, payment_amount, service_fee, reference, payment_intent_id)
    values
      (p_salon_id, p_hairdresser_id, p_day, p_start_hour, p_end_hour, p_payment_amount, p_service_fee, p_reference, p_payment_intent)
    returning *;
end $$;

revoke execute on function public.chairs_in_use(uuid, date, integer) from public, anon, authenticated;
grant execute on function public.chairs_in_use(uuid, date, integer) to service_role;
revoke execute on function public.hours_available(uuid, date, integer, integer) from public, anon, authenticated;
grant execute on function public.hours_available(uuid, date, integer, integer) to service_role;
revoke execute on function public.create_hourly_booking(uuid, uuid, date, integer, integer, integer, integer, text, text) from public, anon, authenticated;
grant execute on function public.create_hourly_booking(uuid, uuid, date, integer, integer, integer, integer, text, text) to service_role;
revoke execute on function public.taken_hours(uuid, date) from public;
grant execute on function public.taken_hours(uuid, date) to anon, authenticated, service_role;
revoke execute on function public.full_days(uuid, date, date) from public;
grant execute on function public.full_days(uuid, date, date) to anon, authenticated, service_role;

-- The availability checks above look up one salon's bookings by day
create index bookings_salon_day on public.bookings (salon_id, booking_date);
