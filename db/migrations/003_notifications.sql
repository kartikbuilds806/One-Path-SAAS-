-- ==========================================
-- MIGRATION 003: Notification Automation
-- Sprint 3 — email notification infrastructure
-- ==========================================

-- 1. Add notifications_enabled flag to profiles
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS notifications_enabled BOOLEAN NOT NULL DEFAULT true;

-- 2. Idempotent send-log table
--    UNIQUE(user_id, notification_type, sent_date) prevents duplicate sends
--    even if the Edge Function runs multiple times in the same window.
CREATE TABLE IF NOT EXISTS public.notification_logs (
    id                UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID      NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    notification_type TEXT      NOT NULL CHECK (notification_type IN ('morning', 'midday', 'evening')),
    sent_date         DATE      NOT NULL DEFAULT CURRENT_DATE,
    created_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT unique_send_per_user_type_day
        UNIQUE (user_id, notification_type, sent_date)
);

-- 3. Enable Row-Level Security
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

-- 4. Users may only SELECT their own logs (read-only transparency)
--    INSERT is intentionally blocked for regular users —
--    only the Edge Function (service role, bypasses RLS) writes here.
CREATE POLICY "Users can view their own notification logs"
    ON public.notification_logs FOR SELECT
    USING (auth.uid() = user_id);
