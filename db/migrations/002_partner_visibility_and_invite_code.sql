-- Add invite_code column
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE;

-- Backfill existing rows with a short random code
UPDATE public.profiles
SET invite_code = substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)
WHERE invite_code IS NULL;

ALTER TABLE public.profiles ALTER COLUMN invite_code SET NOT NULL;

-- Update signup trigger to always generate an invite_code for new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, name, avatar_url, timezone, invite_code)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'name', 'New Path Explorer'),
        new.raw_user_meta_data->>'avatar_url',
        COALESCE(new.raw_user_meta_data->>'timezone', 'UTC'),
        substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Replace the overly broad public-read policy with a narrow, self-only base table policy
DROP POLICY IF EXISTS "Allow public read access to profile summaries" ON public.profiles;
CREATE POLICY "Users can view their own full profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

-- Safe public view for partner search / display (no billing fields)
CREATE OR REPLACE VIEW public.profiles_public AS
SELECT id, name, avatar_url, invite_code FROM public.profiles;

GRANT SELECT ON public.profiles_public TO authenticated;

-- Allow active partners to view each other's active goal (ADDITIVE — existing self-access policy stays)
CREATE POLICY "Active partners can view each other's active goal"
    ON public.goals FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.partnerships p
            WHERE p.status = 'active'
            AND ((p.sender_id = auth.uid() AND p.receiver_id = goals.user_id)
              OR (p.receiver_id = auth.uid() AND p.sender_id = goals.user_id))
        )
    );

-- Allow active partners to view each other's daily logs (for streak/consistency calc)
CREATE POLICY "Active partners can view each other's daily logs"
    ON public.daily_logs FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.partnerships p
            WHERE p.status = 'active'
            AND ((p.sender_id = auth.uid() AND p.receiver_id = daily_logs.user_id)
              OR (p.receiver_id = auth.uid() AND p.sender_id = daily_logs.user_id))
        )
    );

-- Allow same-day edits to a user's own daily log (currently no UPDATE policy exists at all)
CREATE POLICY "Users can update today's own log"
    ON public.daily_logs FOR UPDATE
    USING (auth.uid() = user_id AND date = CURRENT_DATE)
    WITH CHECK (auth.uid() = user_id AND date = CURRENT_DATE);
