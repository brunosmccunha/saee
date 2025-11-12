-- ========================================
-- CORRIGIR RLS: USAR user_profiles AO INVÉS DE user_roles
-- ========================================

-- 1. Criar funções auxiliares que usam user_profiles
CREATE OR REPLACE FUNCTION is_global_admin_via_profiles(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = p_user_id
      AND p.name = 'Administradores'
      AND g.name = 'Administração Geral'
  )
$$;

CREATE OR REPLACE FUNCTION is_group_admin_via_profiles(p_user_id uuid, p_group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id
      AND p.group_id = p_group_id
      AND p.name = 'Administradores'
  )
$$;

CREATE OR REPLACE FUNCTION get_user_group_ids_via_profiles(p_user_id uuid)
RETURNS TABLE(group_id uuid)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT DISTINCT p.group_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = p_user_id
    AND p.group_id IS NOT NULL
$$;

-- 2. Recriar políticas RLS para user_profiles
DROP POLICY IF EXISTS "user_profiles_view_own_or_admin" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_manage_by_admin" ON user_profiles;

CREATE POLICY "user_profiles_select_policy"
ON user_profiles
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR is_global_admin_via_profiles(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND is_group_admin_via_profiles(auth.uid(), p.group_id)
  )
);

CREATE POLICY "user_profiles_modify_policy"
ON user_profiles
FOR ALL
TO authenticated
USING (
  is_global_admin_via_profiles(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND is_group_admin_via_profiles(auth.uid(), p.group_id)
  )
)
WITH CHECK (
  is_global_admin_via_profiles(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND is_group_admin_via_profiles(auth.uid(), p.group_id)
  )
);

-- 3. Recriar políticas RLS para profiles
DROP POLICY IF EXISTS "profiles_view_own_group_or_admin" ON profiles;
DROP POLICY IF EXISTS "profiles_manage_by_admin" ON profiles;

CREATE POLICY "profiles_select_policy"
ON profiles
FOR SELECT
TO authenticated
USING (
  is_global_admin_via_profiles(auth.uid())
  OR group_id IN (
    SELECT group_id FROM get_user_group_ids_via_profiles(auth.uid())
  )
);

CREATE POLICY "profiles_modify_policy"
ON profiles
FOR ALL
TO authenticated
USING (
  (NOT is_system_profile OR is_global_admin_via_profiles(auth.uid()))
  AND (
    is_global_admin_via_profiles(auth.uid())
    OR is_group_admin_via_profiles(auth.uid(), group_id)
  )
)
WITH CHECK (
  (NOT is_system_profile OR is_global_admin_via_profiles(auth.uid()))
  AND (
    is_global_admin_via_profiles(auth.uid())
    OR is_group_admin_via_profiles(auth.uid(), group_id)
  )
);

-- 4. Recriar políticas RLS para permissions
DROP POLICY IF EXISTS "permissions_view_own_group" ON permissions;
DROP POLICY IF EXISTS "permissions_manage_by_admin" ON permissions;

CREATE POLICY "permissions_select_policy"
ON permissions
FOR SELECT
TO authenticated
USING (
  is_global_admin_via_profiles(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = permissions.profile_id
      AND p.group_id IN (
        SELECT group_id FROM get_user_group_ids_via_profiles(auth.uid())
      )
  )
);

CREATE POLICY "permissions_modify_policy"
ON permissions
FOR ALL
TO authenticated
USING (
  is_global_admin_via_profiles(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = permissions.profile_id
      AND is_group_admin_via_profiles(auth.uid(), p.group_id)
  )
)
WITH CHECK (
  is_global_admin_via_profiles(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = permissions.profile_id
      AND is_group_admin_via_profiles(auth.uid(), p.group_id)
  )
);