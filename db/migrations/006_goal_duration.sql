-- MIGRATION 006: Flexible Goal Duration
ALTER TABLE public.goals 
ADD COLUMN duration_days INTEGER NOT NULL DEFAULT 365;

ALTER TABLE public.goals 
ADD CONSTRAINT chk_duration_days CHECK (duration_days BETWEEN 1 AND 365);
