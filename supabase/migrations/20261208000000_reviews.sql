-- A hairdresser can review a salon once, after the last day they booked. Reviews are public,
-- shown with the reviewer's first name only, through the two functions below.

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  salon_id uuid not null references public.salons (id) on delete cascade,
  hairdresser_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz default now()
);

create index on public.reviews (salon_id);

alter table public.reviews enable row level security;

revoke all on public.reviews from anon, authenticated;
grant select, insert on public.reviews to authenticated;
grant all on public.reviews to service_role;

create policy "read own" on public.reviews for select to authenticated
  using (hairdresser_id = auth.uid());

-- Their own booking, still confirmed, and its last day (UK time) has passed
create policy "review after the booking" on public.reviews for insert to authenticated
  with check (
    hairdresser_id = auth.uid()
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id
        and b.hairdresser_id = auth.uid()
        and b.salon_id = reviews.salon_id
        and b.status = 'confirmed'
        and coalesce(b.booking_date_to, b.booking_date) < (now() at time zone 'Europe/London')::date
    )
  );

create function public.salon_reviews(p_salon_id uuid)
returns table (rating smallint, comment text, created_at timestamptz, reviewer text)
language sql stable security definer set search_path = '' as $$
  select r.rating, r.comment, r.created_at,
         coalesce(nullif(split_part(coalesce(p.full_name, ''), ' ', 1), ''), 'A hairdresser')
  from public.reviews r
  join public.profiles p on p.id = r.hairdresser_id
  where r.salon_id = p_salon_id
  order by r.created_at desc;
$$;

create function public.salon_ratings()
returns table (salon_id uuid, average numeric, review_count bigint)
language sql stable security definer set search_path = '' as $$
  select r.salon_id, round(avg(r.rating), 1), count(*)
  from public.reviews r
  group by r.salon_id;
$$;

revoke execute on function public.salon_reviews(uuid), public.salon_ratings() from public;
grant execute on function public.salon_reviews(uuid), public.salon_ratings() to anon, authenticated, service_role;
