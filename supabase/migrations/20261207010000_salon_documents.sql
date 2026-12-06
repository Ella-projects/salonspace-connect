-- Documents salon owners upload, such as public liability insurance. Anyone can see that a
-- salon has uploaded one (type and expiry) before booking; the files open only for the owner
-- and hairdressers with a booking. Nothing here is checked by us.

create table public.salon_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('public_liability', 'permission_to_let')),
  file_path text not null,
  file_name text not null check (char_length(file_name) <= 200),
  expires_on date,
  created_at timestamptz default now()
);

create index on public.salon_documents (owner_id);

create function public.can_see_salon_documents_of(p_owner text) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid()::text = p_owner
    or exists (
      select 1 from public.bookings b
      join public.salons s on s.id = b.salon_id
      where s.owner_id::text = p_owner
        and b.hairdresser_id = auth.uid()
        and b.status <> 'cancelled'
    );
$$;

-- Type and expiry only, for the listing
create function public.salon_credentials(p_salon_id uuid) returns table (kind text, expires_on date)
language sql stable security definer set search_path = '' as $$
  select d.kind, d.expires_on
  from public.salons s
  join public.salon_documents d on d.owner_id = s.owner_id
  where s.id = p_salon_id
  order by d.kind, d.created_at desc;
$$;

revoke execute on function public.can_see_salon_documents_of(text) from public, anon;
grant execute on function public.can_see_salon_documents_of(text) to authenticated, service_role;
revoke execute on function public.salon_credentials(uuid) from public;
grant execute on function public.salon_credentials(uuid) to anon, authenticated, service_role;

alter table public.salon_documents enable row level security;

revoke all on public.salon_documents from anon, authenticated;
grant select, insert, delete on public.salon_documents to authenticated;
grant all on public.salon_documents to service_role;

create policy "see own and booked" on public.salon_documents for select to authenticated
  using (public.can_see_salon_documents_of(owner_id::text));
create policy "owner adds own" on public.salon_documents for insert to authenticated
  with check (
    owner_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'salon_owner')
  );
create policy "owner removes own" on public.salon_documents for delete to authenticated
  using (owner_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('salon-documents', 'salon-documents', false, 5242880,
   array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- Paths start with the owner's user ID
create policy "salon documents: owner adds" on storage.objects for insert to authenticated
  with check (bucket_id = 'salon-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "salon documents: owner removes" on storage.objects for delete to authenticated
  using (bucket_id = 'salon-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "salon documents: owner and booked hairdressers read" on storage.objects for select to authenticated
  using (bucket_id = 'salon-documents' and public.can_see_salon_documents_of((storage.foldername(name))[1]));
