-- Schema reconstructed from the app code after the original project was lost.
-- Rule of thumb: row level security on every table, and only the grants the app needs.

-- ---------------------------------------------------------------- tables

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text check (role in ('salon_owner', 'hairdresser')),
  avatar_url text,
  phone text,
  bio text,
  hairstyle_photos text[],
  created_at timestamptz default now()
);

create table public.salons (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  address text not null,
  city text not null,
  daily_rate integer not null check (daily_rate > 0), -- pence
  spaces integer not null default 1,
  description text,
  availability_date_from date,
  availability_date_to date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.salon_photos (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid not null references public.salons (id) on delete cascade,
  url text not null,
  created_at timestamptz default now()
);

create table public.salon_payment_details (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  -- Stripe holds the bank details. The app still sends empty strings for these.
  account_name text not null default '' check (account_name = ''),
  account_number text not null default '' check (account_number = ''),
  bank_name text not null default '' check (bank_name = ''),
  routing_number text not null default '' check (routing_number = ''),
  stripe_account_id text,
  stripe_account_status text default 'pending',
  stripe_customer_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Bookings are payment records, so a salon or user with bookings cannot be deleted
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid not null references public.salons (id) on delete restrict,
  hairdresser_id uuid not null references public.profiles (id) on delete restrict,
  booking_date date not null,
  booking_date_to date check (booking_date_to >= booking_date),
  booking_time time,
  payment_amount integer not null, -- pence, excluding the service fee
  payment_status text not null default 'paid',
  status text not null default 'confirmed',
  reference text not null,
  payment_transfer_id text,
  payment_transfer_status text,
  salon_owner_paid boolean default false,
  salon_owner_payment_date timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid not null references public.salons (id) on delete cascade,
  hairdresser_id uuid not null references public.profiles (id) on delete cascade,
  salon_owner_id uuid not null references public.profiles (id) on delete cascade,
  booking_reference text,
  hairdresser_unread integer default 0,
  salon_owner_unread integer default 0,
  last_message_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  content text not null,
  read_at timestamptz,
  created_at timestamptz default now()
);

create table public.email_notifications (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  notification_type text not null,
  recipient_email text not null,
  recipient_name text,
  status text not null default 'sent',
  sent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- functions and triggers

-- The profile is created here, so it exists even before the email is confirmed
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    case when new.raw_user_meta_data ->> 'role' in ('salon_owner', 'hairdresser')
      then new.raw_user_meta_data ->> 'role' end
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Security definer functions avoid policies that recurse into each other
create function public.owns_salon(p_salon_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.salons
    where id::text = p_salon_id and owner_id = auth.uid()
  );
$$;

-- Contact details are visible only between people with a booking or conversation
create function public.is_contact(p_other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.bookings b
    join public.salons s on s.id = b.salon_id
    where (b.hairdresser_id = auth.uid() and s.owner_id = p_other)
       or (b.hairdresser_id = p_other and s.owner_id = auth.uid())
  ) or exists (
    select 1 from public.conversations c
    where (c.hairdresser_id = auth.uid() and c.salon_owner_id = p_other)
       or (c.hairdresser_id = p_other and c.salon_owner_id = auth.uid())
  );
$$;

-- Only the stripe-webhook function (service role) may call this
create function public.create_booking(
  p_salon_id uuid,
  p_hairdresser_id uuid,
  p_booking_date date,
  p_booking_time time,
  p_payment_amount integer,
  p_reference text,
  p_booking_date_to date default null
) returns setof public.bookings
language sql security definer set search_path = '' as $$
  insert into public.bookings
    (salon_id, hairdresser_id, booking_date, booking_date_to, booking_time, payment_amount, reference)
  values
    (p_salon_id, p_hairdresser_id, p_booking_date, p_booking_date_to, p_booking_time, p_payment_amount, p_reference)
  returning *;
$$;

create function public.create_conversation_on_booking() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.conversations (salon_id, hairdresser_id, salon_owner_id, booking_reference)
  select new.salon_id, new.hairdresser_id, s.owner_id, new.reference
  from public.salons s where s.id = new.salon_id;
  return new;
end $$;

create trigger create_conversation_on_booking
  after insert on public.bookings
  for each row execute function public.create_conversation_on_booking();

create function public.handle_new_message() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set
    last_message_at = new.created_at,
    updated_at = now(),
    hairdresser_unread = hairdresser_unread + (new.sender_id <> hairdresser_id)::int,
    salon_owner_unread = salon_owner_unread + (new.sender_id <> salon_owner_id)::int
  where id = new.conversation_id;
  return new;
end $$;

create trigger on_message_created
  after insert on public.messages
  for each row execute function public.handle_new_message();

create function public.reset_unread_count(_conversation_id uuid, _user_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.conversations set
    hairdresser_unread = case when hairdresser_id = _user_id then 0 else hairdresser_unread end,
    salon_owner_unread = case when salon_owner_id = _user_id then 0 else salon_owner_unread end
  where id = _conversation_id
    and _user_id = auth.uid()
    and _user_id in (hairdresser_id, salon_owner_id);
$$;

-- ---------------------------------------------------------------- grants

revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

grant select on public.salons, public.salon_photos to anon, authenticated;
grant insert, update, delete on public.salons, public.salon_photos to authenticated;
grant select on public.profiles, public.bookings, public.conversations, public.messages to authenticated;
-- Role and email cannot be changed from the browser
grant update (full_name, avatar_url, phone, bio, hairstyle_photos) on public.profiles to authenticated;
grant insert on public.conversations, public.messages to authenticated;
grant select, insert, update on public.salon_payment_details to authenticated;

grant execute on function public.owns_salon(text), public.is_contact(uuid),
  public.reset_unread_count(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------- row level security

alter table public.profiles enable row level security;
alter table public.salons enable row level security;
alter table public.salon_photos enable row level security;
alter table public.salon_payment_details enable row level security;
alter table public.bookings enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.email_notifications enable row level security; -- no policies: server only

create policy "read own and contacts" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_contact(id));
create policy "update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "listings are public" on public.salons for select using (true);
create policy "salon owners list" on public.salons for insert to authenticated
  with check (
    owner_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'salon_owner')
  );
create policy "owner updates" on public.salons for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owner deletes" on public.salons for delete to authenticated
  using (owner_id = auth.uid());

create policy "photos are public" on public.salon_photos for select using (true);
create policy "owner manages photos" on public.salon_photos for all to authenticated
  using (public.owns_salon(salon_id::text)) with check (public.owns_salon(salon_id::text));

create policy "own payment details" on public.salon_payment_details for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "read own bookings" on public.bookings for select to authenticated
  using (hairdresser_id = auth.uid() or public.owns_salon(salon_id::text));

create policy "participants read" on public.conversations for select to authenticated
  using (auth.uid() in (hairdresser_id, salon_owner_id));
create policy "hairdresser starts" on public.conversations for insert to authenticated
  with check (
    hairdresser_id = auth.uid()
    and salon_owner_id = (select owner_id from public.salons where id = salon_id)
  );

create policy "participants read" on public.messages for select to authenticated
  using (exists (
    select 1 from public.conversations c
    where c.id = conversation_id and auth.uid() in (c.hairdresser_id, c.salon_owner_id)
  ));
create policy "participants send" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and exists (
    select 1 from public.conversations c
    where c.id = conversation_id and auth.uid() in (c.hairdresser_id, c.salon_owner_id)
  ));

-- ---------------------------------------------------------------- realtime and storage

alter publication supabase_realtime add table public.messages, public.conversations;

insert into storage.buckets (id, name, public) values
  ('salon-photos', 'salon-photos', true),
  ('profile-images', 'profile-images', true),
  ('hairstyle-images', 'hairstyle-images', true)
on conflict (id) do nothing;

-- Paths start with the salon ID for salon photos, and the user ID otherwise
create policy "salon owner files" on storage.objects for all to authenticated
  using (bucket_id = 'salon-photos' and public.owns_salon((storage.foldername(name))[1]))
  with check (bucket_id = 'salon-photos' and public.owns_salon((storage.foldername(name))[1]));
create policy "own files" on storage.objects for all to authenticated
  using (bucket_id in ('profile-images', 'hairstyle-images') and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id in ('profile-images', 'hairstyle-images') and (storage.foldername(name))[1] = auth.uid()::text);
