-- ========================================
-- CORREÇÃO DE RECURSÃO INFINITA EM RLS
-- Criar função helper e atualizar políticas
-- ========================================

-- Step 1: Criar função helper que bypassa RLS
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS uuid
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_email text;
BEGIN
  -- Obter email do JWT token
  v_email := auth.jwt()->>'email';
  
  IF v_email IS NULL THEN
    RETURN NULL;
  END IF;
  
  -- Consultar tabela users com SECURITY DEFINER (bypassa RLS)
  SELECT id INTO v_user_id
  FROM users
  WHERE email = v_email
  LIMIT 1;
  
  RETURN v_user_id;
END;
$$;

-- Step 2: Recriar políticas RLS para GROUPS usando a nova função
DROP POLICY IF EXISTS "groups_select_policy" ON groups;
DROP POLICY IF EXISTS "groups_insert_policy" ON groups;
DROP POLICY IF EXISTS "groups_update_policy" ON groups;
DROP POLICY IF EXISTS "groups_delete_policy" ON groups;

CREATE POLICY "groups_select_policy" ON groups
FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = groups.id
      AND p.name = 'Administradores'
  )
);

CREATE POLICY "groups_insert_policy" ON groups
FOR INSERT
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
);

CREATE POLICY "groups_update_policy" ON groups
FOR UPDATE
USING (
  NOT is_protected
  AND (
    is_system_admin((auth.jwt() ->> 'email'::text))
    OR
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = get_current_user_id()
        AND p.group_id = groups.id
        AND p.name = 'Administradores'
    )
  )
);

CREATE POLICY "groups_delete_policy" ON groups
FOR DELETE
USING (
  NOT is_protected
  AND is_system_admin((auth.jwt() ->> 'email'::text))
);

-- Step 3: Recriar políticas RLS para PROFILES usando a nova função
DROP POLICY IF EXISTS "profiles_select_policy" ON profiles;
DROP POLICY IF EXISTS "profiles_modify_policy" ON profiles;

CREATE POLICY "profiles_select_policy" ON profiles
FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = profiles.group_id
      AND p.name = 'Administradores'
  )
);

CREATE POLICY "profiles_modify_policy" ON profiles
FOR ALL
USING (
  NOT is_system_profile
  AND (
    is_system_admin((auth.jwt() ->> 'email'::text))
    OR
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = get_current_user_id()
        AND p.group_id = profiles.group_id
        AND p.name = 'Administradores'
    )
  )
);

-- Step 4: Recriar políticas RLS para USER_PROFILES usando a nova função
DROP POLICY IF EXISTS "user_profiles_select_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_modify_policy" ON user_profiles;

CREATE POLICY "user_profiles_select_policy" ON user_profiles
FOR SELECT
USING (
  user_id = get_current_user_id()
  OR
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM profiles p
    JOIN user_profiles up ON up.profile_id = p.id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = (SELECT group_id FROM profiles WHERE id = user_profiles.profile_id)
      AND p.name = 'Administradores'
  )
);

CREATE POLICY "user_profiles_modify_policy" ON user_profiles
FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM profiles p
    JOIN user_profiles up ON up.profile_id = p.id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = (SELECT group_id FROM profiles WHERE id = user_profiles.profile_id)
      AND p.name = 'Administradores'
  )
);

-- Step 5: Recriar políticas RLS para PERMISSIONS usando a nova função
DROP POLICY IF EXISTS "permissions_select_policy" ON permissions;
DROP POLICY IF EXISTS "permissions_modify_policy" ON permissions;

CREATE POLICY "permissions_select_policy" ON permissions
FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM profiles p
    JOIN user_profiles up ON up.profile_id = p.id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = (SELECT group_id FROM profiles WHERE id = permissions.profile_id)
      AND p.name = 'Administradores'
  )
);

CREATE POLICY "permissions_modify_policy" ON permissions
FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM profiles p
    JOIN user_profiles up ON up.profile_id = p.id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = (SELECT group_id FROM profiles WHERE id = permissions.profile_id)
      AND p.name = 'Administradores'
  )
);

-- ========================================
-- FIM DA CORREÇÃO
-- ========================================