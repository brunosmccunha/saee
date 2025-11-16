-- ========================================
-- SOLUÇÃO DEFINITIVA: Remover SECURITY DEFINER e usar verificação inline
-- Ordem correta: DROP POLICY primeiro, depois DROP FUNCTION
-- ========================================

-- 1. Remover política antiga PRIMEIRO
DROP POLICY IF EXISTS paees_insert_with_permission ON paees;

-- 2. Remover função problemática DEPOIS
DROP FUNCTION IF EXISTS can_insert_paee(uuid);

-- 3. Criar política usando a MESMA lógica das políticas que funcionam
CREATE POLICY paees_insert_with_permission ON paees
FOR INSERT
TO public
WITH CHECK (
  -- Admin global
  is_system_admin(auth.uid())
  OR
  -- Admin do grupo
  user_is_group_admin(auth.uid(), group_id)
  OR
  -- Perfil CLAI no grupo (mesma lógica da política unified_paees_update)
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name = 'CLAI'
      AND p.group_id = paees.group_id
  )
);