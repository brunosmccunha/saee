-- =========================================================================
-- CORREÇÃO DE LOOPS INFINITOS EM RLS - RECRIAR FUNÇÕES COM BYPASS EXPLÍCITO
-- =========================================================================

-- 1. DROP políticas que dependem das funções antigas
DROP POLICY IF EXISTS "user_profiles_select_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_modify_policy" ON user_profiles;
DROP POLICY IF EXISTS "profiles_select_policy" ON profiles;
DROP POLICY IF EXISTS "profiles_modify_policy" ON profiles;
DROP POLICY IF EXISTS "permissions_select_policy" ON permissions;
DROP POLICY IF EXISTS "permissions_modify_policy" ON permissions;
DROP POLICY IF EXISTS "groups_select_policy" ON groups;
DROP POLICY IF EXISTS "groups_insert_policy" ON groups;
DROP POLICY IF EXISTS "groups_update_policy" ON groups;
DROP POLICY IF EXISTS "groups_delete_policy" ON groups;

-- 2. DROP funções antigas
DROP FUNCTION IF EXISTS is_global_admin_via_profiles(uuid);
DROP FUNCTION IF EXISTS is_group_admin_via_profiles(uuid, uuid);
DROP FUNCTION IF EXISTS get_user_group_ids_via_profiles(uuid);

-- 3. RECRIAR funções com SECURITY DEFINER e bypass de RLS explícito
CREATE OR REPLACE FUNCTION is_global_admin_via_profiles(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_admin boolean;
BEGIN
  -- Query direta com SECURITY DEFINER bypassa RLS
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = p_user_id
      AND p.name = 'Administradores'
      AND g.name = 'Administração Geral'
  ) INTO v_is_admin;
  
  RETURN COALESCE(v_is_admin, false);
END;
$$;

CREATE OR REPLACE FUNCTION is_group_admin_via_profiles(p_user_id uuid, p_group_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_admin boolean;
BEGIN
  -- Query direta com SECURITY DEFINER bypassa RLS
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id
      AND p.group_id = p_group_id
      AND p.name = 'Administradores'
  ) INTO v_is_admin;
  
  RETURN COALESCE(v_is_admin, false);
END;
$$;

CREATE OR REPLACE FUNCTION get_user_group_ids_via_profiles(p_user_id uuid)
RETURNS uuid[]
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_group_ids uuid[];
BEGIN
  -- Query direta com SECURITY DEFINER bypassa RLS
  SELECT ARRAY_AGG(DISTINCT p.group_id)
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = p_user_id
  INTO v_group_ids;
  
  RETURN COALESCE(v_group_ids, ARRAY[]::uuid[]);
END;
$$;

-- 4. RECRIAR políticas RLS usando as novas funções

-- GROUPS: Políticas simplificadas
CREATE POLICY "groups_select_policy" ON groups
FOR SELECT
USING (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  id = ANY(get_user_group_ids_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1)))
);

CREATE POLICY "groups_insert_policy" ON groups
FOR INSERT
WITH CHECK (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
);

CREATE POLICY "groups_update_policy" ON groups
FOR UPDATE
USING (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
)
WITH CHECK (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
);

CREATE POLICY "groups_delete_policy" ON groups
FOR DELETE
USING (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  AND NOT is_protected
);

-- PROFILES: Políticas recriadas
CREATE POLICY "profiles_select_policy" ON profiles
FOR SELECT
USING (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  group_id = ANY(get_user_group_ids_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1)))
);

CREATE POLICY "profiles_modify_policy" ON profiles
FOR ALL
USING (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  is_group_admin_via_profiles(
    (SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1),
    group_id
  )
)
WITH CHECK (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  is_group_admin_via_profiles(
    (SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1),
    group_id
  )
);

-- USER_PROFILES: Políticas recriadas
CREATE POLICY "user_profiles_select_policy" ON user_profiles
FOR SELECT
USING (
  user_id = (SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1)
  OR
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  profile_id IN (
    SELECT p.id FROM profiles p
    WHERE p.group_id = ANY(get_user_group_ids_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1)))
  )
);

CREATE POLICY "user_profiles_modify_policy" ON user_profiles
FOR ALL
USING (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  profile_id IN (
    SELECT p.id FROM profiles p
    WHERE is_group_admin_via_profiles(
      (SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1),
      p.group_id
    )
  )
)
WITH CHECK (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  profile_id IN (
    SELECT p.id FROM profiles p
    WHERE is_group_admin_via_profiles(
      (SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1),
      p.group_id
    )
  )
);

-- PERMISSIONS: Políticas recriadas
CREATE POLICY "permissions_select_policy" ON permissions
FOR SELECT
USING (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  profile_id IN (
    SELECT p.id FROM profiles p
    WHERE p.group_id = ANY(get_user_group_ids_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1)))
  )
);

CREATE POLICY "permissions_modify_policy" ON permissions
FOR ALL
USING (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  profile_id IN (
    SELECT p.id FROM profiles p
    WHERE is_group_admin_via_profiles(
      (SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1),
      p.group_id
    )
  )
)
WITH CHECK (
  is_global_admin_via_profiles((SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1))
  OR
  profile_id IN (
    SELECT p.id FROM profiles p
    WHERE is_group_admin_via_profiles(
      (SELECT id FROM users WHERE email = auth.jwt()->>'email' LIMIT 1),
      p.group_id
    )
  )
);