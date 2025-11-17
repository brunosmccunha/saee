-- ========================================
-- CORREÇÃO: RLS SELECT para Group Admins em paee_authorization_requests
-- Permite que Group Admins vejam solicitações do seu grupo
-- ========================================

-- 1. Remover policy antiga
DROP POLICY IF EXISTS "paee_authorization_select_policy" ON public.paee_authorization_requests;

-- 2. Criar nova policy com acesso para Group Admins
CREATE POLICY "paee_authorization_select_policy"
ON public.paee_authorization_requests
FOR SELECT
TO public
USING (
  -- System Admins veem tudo
  is_system_admin(auth.uid()) OR
  
  -- Quem solicitou pode ver
  requested_by = auth.uid() OR
  
  -- Quem respondeu pode ver
  responded_by = auth.uid() OR
  
  -- ✅ CORREÇÃO: Group Admins podem ver solicitações do seu grupo
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_authorization_requests.paee_id
    AND user_is_group_admin(auth.uid(), pa.group_id)
  ) OR
  
  -- CLAI pode ver solicitações do seu grupo
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = paee_authorization_requests.paee_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  ) OR
  
  -- Responsável do estudante pode ver
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = paee_authorization_requests.paee_id
    AND u.responsible_id = auth.uid()
  ) OR
  
  -- O próprio estudante pode ver
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_authorization_requests.paee_id
    AND pa.student_id = auth.uid()
  )
);