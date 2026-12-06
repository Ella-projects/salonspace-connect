
-- Enable the pg_cron and pg_net extensions if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Schedule the job to run every 5 minutes
SELECT cron.schedule(
  'process-booking-notifications',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url:='https://xnjxwckdoluojvvlrcjx.supabase.co/functions/v1/process-booking-notifications',
    headers:='{"Content-Type": "application/json", "Authorization": "Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key') || '"}'::jsonb,
    body:='{}'::jsonb
  ) AS request_id;
  $$
);
