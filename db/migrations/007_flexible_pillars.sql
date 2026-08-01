-- ==========================================
-- MIGRATION 007: Flexible Goal Pillars
-- Allows goals to have 1 to 5 user-defined action pillars
-- ==========================================

-- 1. Drop the old cardinality check constraint on goals if it exists
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN 
        SELECT conname 
        FROM pg_constraint 
        WHERE conrelid = 'public.goals'::regclass 
          AND contype = 'c' 
          AND consrc LIKE '%cardinality(pillars)%'
    LOOP
        EXECUTE 'ALTER TABLE public.goals DROP CONSTRAINT ' || quote_ident(r.conname);
    END LOOP;
END $$;

-- 2. Add constraint allowing exactly 3 (for legacy) OR 0 (for new flexible) elements
ALTER TABLE public.goals 
  ADD CONSTRAINT chk_goals_pillars_count 
  CHECK (cardinality(pillars) = 3 OR cardinality(pillars) = 0 OR cardinality(pillars) IS NULL);

-- 3. Create goal_pillars table
CREATE TABLE IF NOT EXISTS public.goal_pillars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    position SMALLINT NOT NULL CHECK (position BETWEEN 1 AND 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Enable Row-Level Security
ALTER TABLE public.goal_pillars ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for goal_pillars
CREATE POLICY "Users can view their own goal pillars"
    ON public.goal_pillars FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.goals g
            WHERE g.id = goal_id
              AND g.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert their own goal pillars"
    ON public.goal_pillars FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.goals g
            WHERE g.id = goal_id
              AND g.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update their own goal pillars"
    ON public.goal_pillars FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.goals g
            WHERE g.id = goal_id
              AND g.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.goals g
            WHERE g.id = goal_id
              AND g.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own goal pillars"
    ON public.goal_pillars FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.goals g
            WHERE g.id = goal_id
              AND g.user_id = auth.uid()
        )
    );
