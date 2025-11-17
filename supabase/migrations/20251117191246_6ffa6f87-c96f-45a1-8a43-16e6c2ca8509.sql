-- ====================================================================
-- PERMITIR ADMINS/CLAI CONFIRMAREM AUTORIZAÇÕES PAEE
-- Data: 2025-11-17
-- Objetivo: Atualizar RLS para permitir Group Admins e CLAI confirmarem
-- ====================================================================

-- 1. Remover política atual
DROP POLICY IF EXISTS "paee_authorization_update_policy" ON paee_authorization_requests;

-- 2. Criar nova política com acesso para Group Admins e CLAI
CREATE POLICY "paee_authorization_update_policy" ON paee_authorization_requests
FOR UPDATE
USING (
  -- System admins sempre têm acesso
  is_system_admin(auth.uid())
  
  -- Usuário que criou a solicitação
  OR requested_by = auth.uid()
  
  -- Usuário que respondeu à solicitação
  OR responded_by = auth.uid()
  
  -- Usuário que confirmou a solicitação
  OR confirmed_by = auth.uid()
  
  -- Usuário que cancelou a solicitação
  OR cancelled_by = auth.uid()
  
  -- ✨ NOVO: Group Admin do grupo do PAEE
  OR EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_authorization_requests.paee_id
    AND user_is_group_admin(auth.uid(), pa.group_id)
  )
  
  -- ✨ NOVO: Membro CLAI do grupo do PAEE
  OR EXISTS (
    SELECT 1 FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = paee_authorization_requests.paee_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
)
WITH CHECK (
  -- Mesma lógica para WITH CHECK
  is_system_admin(auth.uid())
  OR requested_by = auth.uid()
  OR responded_by = auth.uid()
  OR confirmed_by = auth.uid()
  OR cancelled_by = auth.uid()
  OR EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_authorization_requests.paee_id
    AND user_is_group_admin(auth.uid(), pa.group_id)
  )
  OR EXISTS (
    SELECT 1 FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = paee_authorization_requests.paee_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
);

-- 3. Comentário explicativo
COMMENT ON POLICY "paee_authorization_update_policy" ON paee_authorization_requests IS 
'Política atualizada: Group Admins e membros CLAI podem confirmar autorizações PAEE do seu grupo';