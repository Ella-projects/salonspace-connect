
-- Enable the pg_cron and pg_net extensions if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Schedule the job to run every 5 minutes
SELECT cron.schedule(
  'process-booking-notifications',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url:='https://ykulmcfttssbtsoakvoo.supabase.co/functions/v1/process-booking-notifications',
    headers:='{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.edge_function_key', true) || '"}'::jsonb,
    body:='{}'::jsonb
  ) AS request_id;
  $$
);
