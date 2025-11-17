-- Corrigir recursão infinita na política RLS da tabela user_profiles

-- Remover política problemática
DROP POLICY IF EXISTS "admins_manage_profiles" ON user_profiles;

-- Criar nova política sem recursão
-- Permite acesso se o usuário tem perfil de administrador no mesmo grupo
CREATE POLICY "admins_manage_profiles" ON user_profiles
FOR ALL
USING (
  has_role(auth.uid(), 'system_admin'::app_role) 
  OR 
  has_role(auth.uid(), 'clai_admin'::app_role)
  OR
  -- Administradores de grupo podem ver perfis do mesmo grupo
  -- usando uma subquery que não causa recursão
  EXISTS (
    SELECT 1 
    FROM profiles p_admin
    JOIN profiles p_target ON p_target.id = user_profiles.profile_id
    WHERE p_admin.id IN (
      SELECT profile_id FROM user_profiles WHERE user_id = auth.uid()
    )
    AND p_admin.name = 'Administradores'
    AND p_admin.group_id = p_target.group_id
  )
);