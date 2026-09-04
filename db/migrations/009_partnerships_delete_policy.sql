-- ==========================================
-- MIGRATION 009: Partnerships DELETE RLS Policy
-- Fixes silent failure on partner disconnect
-- ==========================================

-- Allow users involved in a partnership (sender or receiver) to delete/end the partnership record
DROP POLICY IF EXISTS "Users can delete their own partnerships" ON public.partnerships;

CREATE POLICY "Users can delete their own partnerships"
    ON public.partnerships FOR DELETE
    USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
