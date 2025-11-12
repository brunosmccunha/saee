-- ========================================
-- FIX: Eliminar recursão infinita - Remoção completa e recriação
-- ========================================

-- STEP 1: Remover função e todas as políticas dependentes com CASCADE
DROP FUNCTION IF EXISTS get_current_user_id() CASCADE;

-- STEP 2: Recriar get_current_user_id() usando auth.uid()
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS uuid
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN auth.uid();
END;
$$;

-- STEP 3: Atualizar is_system_admin
CREATE OR REPLACE FUNCTION is_system_admin(user_email text)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  );
END;
$$;

-- STEP 4: Atualizar is_administracao_geral_admin
CREATE OR REPLACE FUNCTION is_administracao_geral_admin(user_email text)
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
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  )
$$;

-- STEP 5: Remover e recriar políticas da tabela users
DROP POLICY IF EXISTS "users_select_own" ON users;
DROP POLICY IF EXISTS "users_update_own" ON users;
DROP POLICY IF EXISTS "users_insert_admin" ON users;
DROP POLICY IF EXISTS "users_delete_admin" ON users;

CREATE POLICY "users_select_own"
ON users FOR SELECT
USING (id = auth.uid() OR is_system_admin((auth.jwt() ->> 'email')::text));

CREATE POLICY "users_update_own"
ON users FOR UPDATE
USING (id = auth.uid() OR is_system_admin((auth.jwt() ->> 'email')::text))
WITH CHECK (id = auth.uid() OR is_system_admin((auth.jwt() ->> 'email')::text));

CREATE POLICY "users_insert_admin"
ON users FOR INSERT
WITH CHECK (is_system_admin((auth.jwt() ->> 'email')::text));

CREATE POLICY "users_delete_admin"
ON users FOR DELETE
USING (is_system_admin((auth.jwt() ->> 'email')::text));

-- STEP 6: Recriar TODAS as políticas que usam get_current_user_id()

-- Groups
CREATE POLICY "groups_select_policy"
ON groups FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email')::text) 
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = groups.id
      AND p.name = 'Administradores'
  )
);

CREATE POLICY "groups_update_policy"
ON groups FOR UPDATE
USING (
  NOT is_protected 
  AND (
    is_system_admin((auth.jwt() ->> 'email')::text)
    OR EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = get_current_user_id()
        AND p.group_id = groups.id
        AND p.name = 'Administradores'
    )
  )
);

-- Profiles
CREATE POLICY "profiles_select_policy"
ON profiles FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = profiles.group_id
      AND p.name = 'Administradores'
  )
);

CREATE POLICY "profiles_modify_policy"
ON profiles FOR ALL
USING (
  NOT is_system_profile
  AND (
    is_system_admin((auth.jwt() ->> 'email')::text)
    OR EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = get_current_user_id()
        AND p.group_id = profiles.group_id
        AND p.name = 'Administradores'
    )
  )
);

-- User Profiles
CREATE POLICY "user_profiles_select_policy"
ON user_profiles FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles admin_p ON admin_p.id = up.profile_id
        WHERE up.user_id = get_current_user_id()
          AND admin_p.group_id = p.group_id
          AND admin_p.name = 'Administradores'
      )
  )
);

CREATE POLICY "user_profiles_modify_policy"
ON user_profiles FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles admin_p ON admin_p.id = up.profile_id
        WHERE up.user_id = get_current_user_id()
          AND admin_p.group_id = p.group_id
          AND admin_p.name = 'Administradores'
      )
  )
);

-- Permissions
CREATE POLICY "permissions_select_policy"
ON permissions FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR EXISTS (
    SELECT 1
    FROM profiles p
    JOIN user_profiles up ON up.profile_id = p.id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = (SELECT group_id FROM profiles WHERE id = permissions.profile_id)
      AND p.name = 'Administradores'
  )
);

CREATE POLICY "permissions_modify_policy"
ON permissions FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR EXISTS (
    SELECT 1
    FROM profiles p
    JOIN user_profiles up ON up.profile_id = p.id
    WHERE up.user_id = get_current_user_id()
      AND p.group_id = (SELECT group_id FROM profiles WHERE id = permissions.profile_id)
      AND p.name = 'Administradores'
  )
);

-- PAEEs
CREATE POLICY "paee_select_student"
ON paees FOR SELECT
USING (student_id = get_current_user_id());

CREATE POLICY "paee_select_responsible"
ON paees FOR SELECT
USING (
  student_id IN (
    SELECT student_id 
    FROM get_user_minor_students(get_current_user_id())
  )
);

-- RAIs
CREATE POLICY "rai_insert_teacher"
ON rais FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM peas p
    WHERE p.id = rais.pea_id
      AND p.teacher_id = get_current_user_id()
  )
);

CREATE POLICY "rai_update_teacher"
ON rais FOR UPDATE
USING (
  EXISTS (
    SELECT 1
    FROM peas p
    WHERE p.id = rais.pea_id
      AND p.teacher_id = get_current_user_id()
  )
);

CREATE POLICY "rai_select_authorized"
ON rais FOR SELECT
USING (can_view_rai(get_current_user_id(), id));

-- PEI Disciplines
CREATE POLICY "pei_discipline_coordinator"
ON pei_disciplines FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.id = pei_disciplines.pei_id
      AND c.coordenador_id = get_current_user_id()
  )
);

CREATE POLICY "pei_discipline_select_authorized"
ON pei_disciplines FOR SELECT
USING (can_view_pei_discipline(get_current_user_id(), id));

-- PEAs
CREATE POLICY "pea_select_authorized"
ON peas FOR SELECT
USING (can_view_pea(get_current_user_id(), id));

-- Notifications
CREATE POLICY "notifications_select_own"
ON notifications FOR SELECT
USING (user_id = get_current_user_id() OR is_system_admin((auth.jwt() ->> 'email')::text));

CREATE POLICY "notifications_update_own"
ON notifications FOR UPDATE
USING (user_id = get_current_user_id() OR is_system_admin((auth.jwt() ->> 'email')::text))
WITH CHECK (user_id = get_current_user_id() OR is_system_admin((auth.jwt() ->> 'email')::text));

CREATE POLICY "notifications_delete_own"
ON notifications FOR DELETE
USING (user_id = get_current_user_id() OR is_system_admin((auth.jwt() ->> 'email')::text));

-- ========================================
-- FIM
-- ========================================