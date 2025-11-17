-- Corrigir recursão infinita na política RLS da tabela user_profiles
-- Usar função SECURITY DEFINER para evitar recursão

-- Remover política problemática
DROP POLICY IF EXISTS "admins_manage_profiles" ON user_profiles;

-- Criar nova política usando SECURITY DEFINER function
-- Isso evita recursão porque a função bypassa RLS
CREATE POLICY "admins_manage_profiles" ON user_profiles
FOR ALL
USING (
  -- System admins da Administração Geral
  has_role(auth.uid(), 'system_admin'::app_role) 
  OR 
  -- CLAI admins da Administração Geral
  has_role(auth.uid(), 'clai_admin'::app_role)
  OR
  -- Administradores de grupo podem ver perfis do mesmo grupo
  -- usando função SECURITY DEFINER que NÃO causa recursão
  EXISTS (
    SELECT 1 
    FROM profiles p_target
    WHERE p_target.id = user_profiles.profile_id
      AND is_group_admin_via_profiles(auth.uid(), p_target.group_id)
  )
);