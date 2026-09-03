-- ==========================================
-- MIGRATION 008: Profiles RLS Security & AI Request Logs
-- Sprint Security & System Health Fixes
-- ==========================================

-- 1. Restrict profiles SELECT policy to self-only
--    Cross-user partner reads route via public.profiles_public view (Migration 002)
DROP POLICY IF EXISTS "Allow public read access to profile summaries" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own full profile" ON public.profiles;

CREATE POLICY "Users can view their own full profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

-- 2. Create ai_request_logs table for server-side rate-limiting
CREATE TABLE IF NOT EXISTS public.ai_request_logs (
    id           UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID      NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    request_type TEXT      NOT NULL DEFAULT 'summary',
    created_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE public.ai_request_logs ENABLE ROW LEVEL SECURITY;

-- Users can view their own request logs
CREATE POLICY "Users can view own AI request logs"
    ON public.ai_request_logs FOR SELECT
    USING (auth.uid() = user_id);

-- Users can insert their own AI request log records
CREATE POLICY "Users can insert own AI request logs"
    ON public.ai_request_logs FOR INSERT
    WITH CHECK (auth.uid() = user_id);
