-- A hairdresser can ask to be emailed when a salon lists a space in a city.

create table public.city_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  city text not null check (char_length(city) between 2 and 100),
  created_at timestamptz default now()
);

create unique index on public.city_alerts (user_id, lower(city));

alter table public.city_alerts enable row level security;

revoke all on public.city_alerts from anon, authenticated;
grant select, insert, delete on public.city_alerts to authenticated;
grant all on public.city_alerts to service_role;

create policy "read own" on public.city_alerts for select to authenticated
  using (user_id = auth.uid());
create policy "delete own" on public.city_alerts for delete to authenticated
  using (user_id = auth.uid());
-- Hairdressers only, and no more than five
create policy "add own" on public.city_alerts for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'hairdresser')
    and (select count(*) from public.city_alerts where user_id = auth.uid()) < 5
  );

-- When the alert emails for a salon went out, so each salon is announced once.
-- Salons that exist already are marked, so they never trigger alerts.
alter table public.salons add column alerts_sent_at timestamptz;
update public.salons set alerts_sent_at = now();
