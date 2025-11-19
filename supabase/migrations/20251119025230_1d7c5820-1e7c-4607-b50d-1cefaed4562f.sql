-- ========================================
-- CORREÇÃO: Ajustar RLS users para não quebrar Administração Geral
-- ========================================

-- Corrigir política para usar is_system_admin corretamente
DROP POLICY IF EXISTS "users_read_own_or_group_data" ON public.users;

CREATE POLICY "users_read_own_or_group_data"
ON public.users FOR SELECT
TO authenticated
USING (
  -- Próprio usuário sempre pode ver
  auth.uid() = id
  
  -- Admin sistema (Administração Geral) pode ver TODOS
  OR is_system_admin(auth.uid())
  
  -- Usuários do mesmo grupo podem ver dados básicos
  -- Dados sensíveis ainda requerem user_can_view_sensitive_data()
  OR EXISTS (
    SELECT 1
    FROM user_profiles up_viewer
    JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN user_profiles up_target ON up_target.user_id = users.id
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_viewer.user_id = auth.uid()
      AND p_viewer.group_id = p_target.group_id
  )
);

COMMENT ON POLICY "users_read_own_or_group_data" ON public.users IS 
'Permite visualizar usuários do mesmo grupo. Admins sistema veem todos. Dados sensíveis requerem users_view_sensitive_data';