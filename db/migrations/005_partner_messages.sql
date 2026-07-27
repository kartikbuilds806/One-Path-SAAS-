-- ==========================================
-- MIGRATION 005: Partner Chat Persistence
-- Sprint Bug Fixes — persistent accountability chat
-- ==========================================

-- 1. Create partner_messages table
CREATE TABLE IF NOT EXISTS public.partner_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partnership_id UUID NOT NULL REFERENCES public.partnerships(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Enable Row-Level Security
ALTER TABLE public.partner_messages ENABLE ROW LEVEL SECURITY;

-- 3. SELECT policy: Users can select messages from partnerships where they are either sender_id or receiver_id.
CREATE POLICY "Users can view messages in their partnerships"
    ON public.partner_messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.partnerships p
            WHERE p.id = partnership_id
              AND (p.sender_id = auth.uid() OR p.receiver_id = auth.uid())
        )
    );

-- 4. INSERT policy: Users can insert messages in active partnerships they belong to, with sender_id = auth.uid().
CREATE POLICY "Users can insert messages in their active partnerships"
    ON public.partner_messages FOR INSERT
    WITH CHECK (
        auth.uid() = sender_id
        AND EXISTS (
            SELECT 1 FROM public.partnerships p
            WHERE p.id = partnership_id
              AND p.status = 'active'
              AND (p.sender_id = auth.uid() OR p.receiver_id = auth.uid())
        )
    );

-- 5. Enable Realtime publication for the partner_messages table
-- Note: In Supabase, the publication 'supabase_realtime' usually exists.
-- We check if it is active and add partner_messages to it.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.partner_messages;
    END IF;
END $$;
