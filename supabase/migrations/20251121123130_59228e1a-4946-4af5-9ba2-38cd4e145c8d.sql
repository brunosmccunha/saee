-- ========================================
-- CORREÇÃO EMERGENCIAL: Políticas RLS para Tabelas de Permissões
-- Resolve "permission denied for table users" sem desabilitar RLS
-- ========================================

-- ========================================
-- POLÍTICAS PARA user_profiles
-- ========================================

-- Permitir usuários verem seus próprios perfis
CREATE POLICY "users_view_own_profiles"
ON public.user_profiles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Permitir Administração Geral ver todos os perfis
CREATE POLICY "administracao_geral_view_all_user_profiles"
ON public.user_profiles
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM user_profiles up_admin
    JOIN profiles p_admin ON p_admin.id = up_admin.profile_id
    JOIN groups g_admin ON g_admin.id = p_admin.group_id
    WHERE up_admin.user_id = auth.uid()
      AND g_admin.name = 'Administração Geral'
      AND g_admin.is_protected = true
  )
);

-- Permitir admins de grupo ver perfis do seu grupo
CREATE POLICY "group_admins_view_group_user_profiles"
ON public.user_profiles
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM user_profiles up_admin
    JOIN profiles p_admin ON p_admin.id = up_admin.profile_id
    JOIN profiles p_target ON p_target.id = user_profiles.profile_id
    WHERE up_admin.user_id = auth.uid()
      AND p_admin.group_id = p_target.group_id
      AND p_admin.name IN ('Administradores', 'CLAI')
  )
);

-- ========================================
-- POLÍTICAS PARA profiles (já existem algumas, adicionar as que faltam)
-- ========================================

-- Esta política já existe: admins_geral_view_all_profiles
-- Esta política já existe: group_admins_view_group_profiles
-- Esta política já existe: users_view_own_profiles

-- Adicionar política para permitir acesso a perfis do sistema (necessários para funções)
CREATE POLICY "authenticated_view_system_profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (is_system_profile = true);

-- ========================================
-- POLÍTICAS PARA permissions
-- ========================================

-- Já existem: admins_geral_view_all_permissions, admins_view_permissions, admins_manage_permissions

-- Adicionar política para usuários verem permissões dos seus próprios perfis
CREATE POLICY "users_view_own_profile_permissions"
ON public.permissions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM user_profiles up
    WHERE up.user_id = auth.uid()
      AND up.profile_id = permissions.profile_id
  )
);

-- Adicionar política para admins de grupo verem permissões dos perfis do grupo
CREATE POLICY "group_admins_view_group_permissions"
ON public.permissions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM user_profiles up_admin
    JOIN profiles p_admin ON p_admin.id = up_admin.profile_id
    JOIN profiles p_target ON p_target.id = permissions.profile_id
    WHERE up_admin.user_id = auth.uid()
      AND p_admin.group_id = p_target.group_id
      AND p_admin.name IN ('Administradores', 'CLAI')
  )
);

-- ========================================
-- POLÍTICAS PARA groups (já existem algumas)
-- ========================================

-- Já existe: admins_geral_view_all_groups
-- Já existe: groups_select_policy (usa can_view_group function)

-- Adicionar política para usuários verem grupos dos seus perfis
CREATE POLICY "users_view_own_groups"
ON public.groups
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = groups.id
  )
);

-- ========================================
-- GRANT EXECUTE nas funções críticas
-- ========================================

GRANT EXECUTE ON FUNCTION get_all_user_permissions_data(text) TO authenticated;
GRANT EXECUTE ON FUNCTION get_own_user_profile_complete() TO authenticated;
GRANT EXECUTE ON FUNCTION is_administracao_geral_admin(text) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_permissions(text) TO authenticated;