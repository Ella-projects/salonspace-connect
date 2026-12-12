-- The email retry job used to have one project's address written into it. It now reads the
-- address and key from this project's own Vault, so staging and live each call themselves.
--
-- Set these once in each project (SQL editor), using that project's own values:
--   select vault.create_secret('https://YOUR-PROJECT-REF.supabase.co', 'project_url');
--   select vault.create_secret('YOUR-SERVICE-ROLE-KEY', 'service_role_key');
-- If either is missing the job does nothing, so a new project never calls another one.

create extension if not exists pg_cron;
create extension if not exists pg_net;

create or replace function public.run_booking_notifications() returns void
language plpgsql security definer set search_path = '' as $$
declare
  project_url text;
  service_key text;
begin
  select decrypted_secret into project_url from vault.decrypted_secrets where name = 'project_url';
  select decrypted_secret into service_key from vault.decrypted_secrets where name = 'service_role_key';

  if project_url is null or service_key is null then
    return;
  end if;

  perform net.http_post(
    url := rtrim(project_url, '/') || '/functions/v1/process-booking-notifications',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || service_key),
    body := '{}'::jsonb
  );
end $$;

revoke execute on function public.run_booking_notifications() from public, anon, authenticated;

-- Replace the old job, whatever address it had
do $$
begin
  perform cron.unschedule('process-booking-notifications');
exception when others then
  null;
end $$;

select cron.schedule(
  'process-booking-notifications',
  '*/5 * * * *',
  $$ select public.run_booking_notifications(); $$
);
