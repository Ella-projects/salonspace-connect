-- Which days a salon cannot take another booking on, so the booking form can grey them out.
-- It shows dates only, never who booked.

create function public.full_days(p_salon_id uuid, p_from date, p_to date) returns setof date
language sql stable security definer set search_path = '' as $$
  select d.day::date
  from public.salons s
  cross join generate_series(
    p_from::timestamp,
    least(p_to, p_from + 365)::timestamp, -- a year at most
    interval '1 day'
  ) as d(day)
  where s.id = p_salon_id
    and (
      select count(*) from public.bookings b
      where b.salon_id = s.id
        and b.status <> 'cancelled'
        and d.day::date between b.booking_date and coalesce(b.booking_date_to, b.booking_date)
    ) >= s.spaces
  order by 1;
$$;

revoke execute on function public.full_days(uuid, date, date) from public;
grant execute on function public.full_days(uuid, date, date) to anon, authenticated, service_role;
