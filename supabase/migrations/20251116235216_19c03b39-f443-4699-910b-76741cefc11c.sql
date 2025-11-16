-- Corrigir política RLS da tabela user_profiles para permitir que administradores de grupo vejam estudantes do seu grupo

-- Remover política antiga
DROP POLICY IF EXISTS "admins_manage_profiles" ON user_profiles;

-- Criar nova política que permite:
-- 1. System admins verem tudo
-- 2. CLAI admins verem tudo
-- 3. Administradores de grupo verem perfis do seu grupo
CREATE POLICY "admins_manage_profiles" ON user_profiles
FOR ALL
USING (
  has_role(auth.uid(), 'system_admin'::app_role) 
  OR 
  has_role(auth.uid(), 'clai_admin'::app_role)
  OR
  -- Administradores de grupo podem ver perfis do mesmo grupo
  EXISTS (
    SELECT 1 FROM user_profiles up_admin
    JOIN profiles p_admin ON p_admin.id = up_admin.profile_id
    JOIN profiles p_target ON p_target.id = user_profiles.profile_id
    WHERE up_admin.user_id = auth.uid()
      AND p_admin.name = 'Administradores'
      AND p_admin.group_id = p_target.group_id
  )
);