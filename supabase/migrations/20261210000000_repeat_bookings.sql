-- Repeat bookings: one payment books the same weekday for several weeks. Each week is its own
-- booking, so it can be cancelled and reviewed separately, and the bookings share a group.

alter table public.bookings
  add column group_id uuid,
  add column service_fee integer check (service_fee >= 0); -- pence, this booking's share of the fee

create index on public.bookings (group_id);

-- One conversation for the whole group, started by its earliest booking
create or replace function public.create_conversation_on_booking() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.group_id is not null and exists (
    select 1 from public.bookings b
    where b.group_id = new.group_id and b.booking_date < new.booking_date
  ) then
    return new;
  end if;

  insert into public.conversations (salon_id, hairdresser_id, salon_owner_id, booking_reference)
  select new.salon_id, new.hairdresser_id, s.owner_id, new.reference
  from public.salons s where s.id = new.salon_id;
  return new;
end $$;

-- All or nothing: if any one date is full, none are booked and SALON_FULL is raised.
-- Only the stripe-webhook function (service role) may call this.
create function public.create_repeat_bookings(
  p_salon_id uuid,
  p_hairdresser_id uuid,
  p_dates date[],
  p_payment_amount integer,
  p_service_fee integer,
  p_reference text,
  p_payment_intent text
) returns setof public.bookings
language plpgsql security definer set search_path = '' as $$
declare
  the_group uuid;
  day date;
  position integer := 0;
begin
  if coalesce(array_length(p_dates, 1), 0) < 2 or array_length(p_dates, 1) > 12 then
    raise exception 'BAD_DATES';
  end if;

  -- One booking at a time per salon, so two payments cannot both take the last space
  perform 1 from public.salons where id = p_salon_id for update;

  -- A repeat delivery of the same payment returns what was already booked
  select group_id into the_group from public.bookings where reference = p_reference;
  if found then
    return query select * from public.bookings where group_id = the_group order by booking_date;
    return;
  end if;

  the_group := gen_random_uuid();
  foreach day in array p_dates loop
    position := position + 1;
    if not public.dates_available(p_salon_id, day, day) then
      raise exception 'SALON_FULL';
    end if;
    insert into public.bookings
      (salon_id, hairdresser_id, booking_date, payment_amount, service_fee, reference, payment_intent_id, group_id)
    values
      (p_salon_id, p_hairdresser_id, day, p_payment_amount, p_service_fee,
       case when position = 1 then p_reference else p_reference || '-' || position end,
       p_payment_intent, the_group);
  end loop;

  return query select * from public.bookings where group_id = the_group order by booking_date;
end $$;

revoke execute on function public.create_repeat_bookings(uuid, uuid, date[], integer, integer, text, text) from public, anon, authenticated;
grant execute on function public.create_repeat_bookings(uuid, uuid, date[], integer, integer, text, text) to service_role;
