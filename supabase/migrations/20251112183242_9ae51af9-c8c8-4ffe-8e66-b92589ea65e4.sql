-- ========================================
-- CORRIGIR PARADOXO DO LOGIN - RLS POLICY
-- ========================================

-- Permitir que usuários não autenticados (anon) vejam APENAS seu próprio 
-- registro durante o processo de login
CREATE POLICY "anon_can_select_own_user_for_login"
ON public.users
FOR SELECT
TO anon
USING (email = (auth.jwt() ->> 'email'::text));