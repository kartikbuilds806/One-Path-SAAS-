-- ==========================================
-- ONE PATH DATABASE SCHEMA
-- Designed for Supabase / PostgreSQL
-- Enforces data integrity & RLS policies
-- ==========================================

-- Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
-- Linked to Supabase Auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    avatar_url TEXT,
    timezone TEXT NOT NULL DEFAULT 'UTC',
    stripe_customer_id TEXT,
    subscription_tier TEXT NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'team')),
    subscription_status TEXT NOT NULL DEFAULT 'inactive',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY "Allow public read access to profile summaries" 
    ON public.profiles FOR SELECT 
    USING (true);

CREATE POLICY "Allow users to update their own profile" 
    ON public.profiles FOR UPDATE 
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- 2. GOALS TABLE
CREATE TABLE IF NOT EXISTS public.goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    target_date TIMESTAMP WITH TIME ZONE NOT NULL,
    duration_days INTEGER NOT NULL DEFAULT 365 CONSTRAINT chk_duration_days CHECK (duration_days BETWEEN 1 AND 365),
    pillars TEXT[] NOT NULL CHECK (cardinality(pillars) = 3 OR cardinality(pillars) = 0),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
    abandonment_reason TEXT,
    lesson_learned TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enforce ONLY ONE active goal per user at any given time
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_goal 
    ON public.goals(user_id) 
    WHERE (status = 'active');

-- Enable Row-Level Security
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- Goals RLS Policies
CREATE POLICY "Users can view their own goals" 
    ON public.goals FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own goals" 
    ON public.goals FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals" 
    ON public.goals FOR UPDATE 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 2b. GOAL PILLARS TABLE (for flexible dynamic pillars)
CREATE TABLE IF NOT EXISTS public.goal_pillars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    position SMALLINT NOT NULL CHECK (position BETWEEN 1 AND 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE public.goal_pillars ENABLE ROW LEVEL SECURITY;

-- Goal Pillars RLS Policies
CREATE POLICY "Users can view their own goal pillars" 
    ON public.goal_pillars FOR SELECT 
    USING (EXISTS (
        SELECT 1 FROM public.goals g 
        WHERE g.id = goal_id AND g.user_id = auth.uid()
    ));

CREATE POLICY "Users can create their own goal pillars" 
    ON public.goal_pillars FOR INSERT 
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.goals g 
        WHERE g.id = goal_id AND g.user_id = auth.uid()
    ));

CREATE POLICY "Users can update their own goal pillars" 
    ON public.goal_pillars FOR UPDATE 
    USING (EXISTS (
        SELECT 1 FROM public.goals g 
        WHERE g.id = goal_id AND g.user_id = auth.uid()
    ))
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.goals g 
        WHERE g.id = goal_id AND g.user_id = auth.uid()
    ));

CREATE POLICY "Users can delete their own goal pillars" 
    ON public.goal_pillars FOR DELETE 
    USING (EXISTS (
        SELECT 1 FROM public.goals g 
        WHERE g.id = goal_id AND g.user_id = auth.uid()
    ));

-- 3. DAILY LOGS TABLE
CREATE TABLE IF NOT EXISTS public.daily_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL CHECK (status IN ('focus', 'distraction', 'missed')),
    action_text TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enforce ONLY ONE daily log entry per goal per date
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_daily_log 
    ON public.daily_logs(goal_id, date);

-- Enable Row-Level Security
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;

-- Daily Logs RLS Policies
CREATE POLICY "Users can view their own daily logs" 
    ON public.daily_logs FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own daily logs" 
    ON public.daily_logs FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

-- 4. PARTNERSHIPS TABLE
CREATE TABLE IF NOT EXISTS public.partnerships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected')),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT chk_different_users CHECK (sender_id != receiver_id),
    CONSTRAINT unique_partnership UNIQUE (sender_id, receiver_id)
);

-- Enable Row-Level Security
ALTER TABLE public.partnerships ENABLE ROW LEVEL SECURITY;

-- Partnerships RLS Policies
CREATE POLICY "Users can view their own partnerships" 
    ON public.partnerships FOR SELECT 
    USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can request partnerships" 
    ON public.partnerships FOR INSERT 
    WITH CHECK (auth.uid() = sender_id AND status = 'pending');

CREATE POLICY "Users can update their own partnerships" 
    ON public.partnerships FOR UPDATE 
    USING (auth.uid() = sender_id OR auth.uid() = receiver_id)
    WITH CHECK (
        -- If the receiver is updating, they are allowed to accept (active) or reject
        (auth.uid() = receiver_id)
        -- If the sender is updating, they cannot force-approve status to 'active'
        OR (auth.uid() = sender_id AND status != 'active')
    );

CREATE POLICY "Users can delete their own partnerships" 
    ON public.partnerships FOR DELETE 
    USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- 5. PARTNER NUDGE LOGS TABLE
CREATE TABLE IF NOT EXISTS public.partner_nudge_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partnership_id UUID NOT NULL REFERENCES public.partnerships(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    nudge_type TEXT NOT NULL DEFAULT 'nudge' CHECK (nudge_type IN ('nudge', 'streak_alert')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE public.partner_nudge_logs ENABLE ROW LEVEL SECURITY;

-- Partner Nudges RLS Policies
CREATE POLICY "Users can view partner nudges" 
    ON public.partner_nudge_logs FOR SELECT 
    USING (auth.uid() = sender_id OR EXISTS (
        SELECT 1 FROM public.partnerships p 
        WHERE p.id = partnership_id AND (p.sender_id = auth.uid() OR p.receiver_id = auth.uid())
    ));

CREATE POLICY "Users can insert partner nudges" 
    ON public.partner_nudge_logs FOR INSERT 
    WITH CHECK (auth.uid() = sender_id AND EXISTS (
        SELECT 1 FROM public.partnerships p 
        WHERE p.id = partnership_id AND p.status = 'active' AND (p.sender_id = auth.uid() OR p.receiver_id = auth.uid())
    ));

-- ==========================================
-- TRIGGERS AND FUNCTIONS
-- Auto-sync Supabase auth users to profiles
-- ==========================================

-- Function to handle new user signup trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, name, avatar_url, timezone)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'name', 'New Path Explorer'),
        new.raw_user_meta_data->>'avatar_url',
        COALESCE(new.raw_user_meta_data->>'timezone', 'UTC')
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to execute the function on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to auto-update updated_at timestamps
CREATE OR REPLACE FUNCTION public.update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    new.updated_at = NOW();
    RETURN new;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_modtime BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER update_goals_modtime BEFORE UPDATE ON public.goals FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER update_daily_logs_modtime BEFORE UPDATE ON public.daily_logs FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER update_partnerships_modtime BEFORE UPDATE ON public.partnerships FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
