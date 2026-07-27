-- Enable pg_cron and pg_net extensions if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Remove existing job if any (safe to re-run)
SELECT cron.unschedule('send-notifications') 
WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-notifications');

-- Schedule Edge Function every 20 minutes
SELECT cron.schedule(
  'send-notifications',
  '*/20 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://qcgxfgzxdfdkfzaqxnmx.supabase.co/functions/v1/send-notifications',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjZ3hmZ3p4ZGZka2Z6YXF4bm14Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5NTg5OTIsImV4cCI6MjA5OTUzNDk5Mn0.71SC0w-x0vBs4A4U_-G5_ALaPriJMaohWC0adainlSY"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);
