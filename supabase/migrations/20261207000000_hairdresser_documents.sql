-- Insurance and qualification documents. Hairdressers upload them; salon owners can see them
-- once there is a booking between them. Nobody here checks them, they are shown as uploaded.

create table public.hairdresser_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('insurance', 'qualification')),
  file_path text not null,
  file_name text not null check (char_length(file_name) <= 200),
  expires_on date,
  created_at timestamptz default now()
);

create index on public.hairdresser_documents (user_id);

-- The person themselves, or a salon owner with an active booking from them.
-- Text arguments so storage paths never need a cast.
create function public.can_see_documents_of(p_user text) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid()::text = p_user
    or exists (
      select 1 from public.bookings b
      join public.salons s on s.id = b.salon_id
      where b.hairdresser_id::text = p_user
        and s.owner_id = auth.uid()
        and b.status <> 'cancelled'
    );
$$;

revoke execute on function public.can_see_documents_of(text) from public, anon;
grant execute on function public.can_see_documents_of(text) to authenticated, service_role;

alter table public.hairdresser_documents enable row level security;

revoke all on public.hairdresser_documents from anon, authenticated;
grant select, insert, delete on public.hairdresser_documents to authenticated;
grant all on public.hairdresser_documents to service_role;

create policy "see own and booked" on public.hairdresser_documents for select to authenticated
  using (public.can_see_documents_of(user_id::text));
create policy "hairdresser adds own" on public.hairdresser_documents for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'hairdresser')
  );
create policy "hairdresser removes own" on public.hairdresser_documents for delete to authenticated
  using (user_id = auth.uid());

-- Private bucket: files are opened with short-lived links, never public URLs
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('hairdresser-documents', 'hairdresser-documents', false, 5242880,
   array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- Paths start with the owner's user ID
create policy "documents: owner adds" on storage.objects for insert to authenticated
  with check (bucket_id = 'hairdresser-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "documents: owner removes" on storage.objects for delete to authenticated
  using (bucket_id = 'hairdresser-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "documents: owner and booked salons read" on storage.objects for select to authenticated
  using (bucket_id = 'hairdresser-documents' and public.can_see_documents_of((storage.foldername(name))[1]));
