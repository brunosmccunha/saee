-- ========================================
-- FIX: Eliminar recursão infinita nas políticas RLS (v2 com CASCADE)
-- Estratégia: Usar auth.uid() diretamente ao invés de consultar a tabela users
-- ========================================

-- STEP 1: Remover get_current_user_id() com CASCADE
DROP FUNCTION IF EXISTS get_current_user_id() CASCADE;

-- STEP 2: Recriar get_current_user_id() para usar auth.uid() diretamente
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

-- STEP 3: Simplificar políticas RLS da tabela users
DROP POLICY IF EXISTS "users_select_policy" ON users;
DROP POLICY IF EXISTS "users_insert_policy" ON users;
DROP POLICY IF EXISTS "users_update_policy" ON users;
DROP POLICY IF EXISTS "users_delete_policy" ON users;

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

-- STEP 4: Atualizar is_system_admin para usar auth.uid() diretamente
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

-- STEP 5: Atualizar is_administracao_geral_admin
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

-- STEP 6: Recriar políticas que foram dropadas pelo CASCADE

-- Recriar políticas de groups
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

-- Recriar políticas de profiles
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

-- Recriar políticas de user_profiles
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

-- Recriar políticas de permissions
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

-- Recriar políticas de paees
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

-- Recriar políticas de rais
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

-- Recriar políticas de pei_disciplines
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

-- Recriar políticas de peas
CREATE POLICY "pea_select_authorized"
ON peas FOR SELECT
USING (can_view_pea(get_current_user_id(), id));

-- Recriar políticas de notifications
DROP POLICY IF EXISTS "Usuários podem ver suas próprias notificações" ON notifications;
DROP POLICY IF EXISTS "Usuários podem atualizar suas próprias notificações" ON notifications;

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
-- FIM DA CORREÇÃO
-- ========================================