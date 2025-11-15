-- ============================================
-- CORREÇÃO COMPLETA: RLS POLICIES OTIMIZADAS
-- ============================================

-- ETAPA 1: Dropar funções duplicadas COM CASCADE
DROP FUNCTION IF EXISTS user_is_group_admin(text, uuid) CASCADE;
DROP FUNCTION IF EXISTS user_is_group_admin(uuid, uuid) CASCADE;

-- Recriar função unificada e otimizada
CREATE OR REPLACE FUNCTION user_is_group_admin(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
      AND p.name IN ('Administradores', 'CLAI')
  );
$$;

-- ETAPA 2: Criar função otimizada para user_bonds
CREATE OR REPLACE FUNCTION can_view_user_bond(
  _bond_user_id uuid,
  _viewer_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT _bond_user_id = _viewer_id
  OR is_system_admin((SELECT email FROM auth.users WHERE id = _viewer_id)::text)
  OR EXISTS (
    SELECT 1
    FROM user_profiles up1
    JOIN profiles p1 ON p1.id = up1.profile_id
    WHERE up1.user_id = _viewer_id
      AND p1.name IN ('Administradores', 'CLAI')
      AND p1.group_id IN (
        SELECT p2.group_id
        FROM user_profiles up2
        JOIN profiles p2 ON p2.id = up2.profile_id
        WHERE up2.user_id = _bond_user_id
      )
  );
$$;

-- ETAPA 3: Criar função otimizada para groups
CREATE OR REPLACE FUNCTION can_view_group(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT is_system_admin((SELECT email FROM auth.users WHERE id = _user_id)::text)
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
  );
$$;

-- ETAPA 4: Recriar políticas RLS de paees
CREATE POLICY "paees_insert_policy" ON paees
FOR INSERT TO authenticated
WITH CHECK (user_is_group_admin(auth.uid(), group_id));

CREATE POLICY "paees_update_policy" ON paees
FOR UPDATE TO authenticated
USING (
  user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1 FROM peis p
    WHERE p.paee_id = paees.id AND p.coordinator_id = auth.uid()
  )
)
WITH CHECK (
  user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1 FROM peis p
    WHERE p.paee_id = paees.id AND p.coordinator_id = auth.uid()
  )
);

CREATE POLICY "paees_delete_policy" ON paees
FOR DELETE TO authenticated
USING (user_is_group_admin(auth.uid(), group_id));

CREATE POLICY "paees_select_optimized" ON paees
FOR SELECT TO authenticated
USING (
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid())::text)
  OR user_is_group_admin(auth.uid(), group_id)
  OR user_is_coordinator_in_group((SELECT email FROM auth.users WHERE id = auth.uid())::text, group_id)
  OR student_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = paees.student_id AND u.responsible_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM user_bonds ub
    WHERE ub.user_id = auth.uid()
    AND ub.active = true
    AND ub.type = 'Docente'
    AND (ub.course_id IS NULL OR ub.course_id IN (
      SELECT c.id FROM courses c WHERE c.group_id = paees.group_id
    ))
  )
);

-- ETAPA 5: Recriar políticas RLS de peis
CREATE POLICY "peis_select_optimized" ON peis
FOR SELECT TO authenticated
USING (
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid())::text)
  OR coordinator_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
    AND user_is_group_admin(auth.uid(), pa.group_id)
  )
  OR EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id AND pa.student_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = peis.paee_id AND u.responsible_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = peis.id
    AND ud.user_id = auth.uid()
    AND ud.active = true
  )
  OR EXISTS (
    SELECT 1 FROM user_bonds ub
    JOIN paees pa ON pa.id = peis.paee_id
    JOIN courses c ON c.id = peis.course_id
    WHERE ub.user_id = auth.uid()
    AND ub.active = true
    AND ub.type = 'Docente'
    AND (ub.course_id = peis.course_id OR ub.course_id IS NULL)
    AND c.group_id = pa.group_id
  )
);

-- ETAPA 6: Substituir políticas RLS de user_bonds
DROP POLICY IF EXISTS "group_admins_view_group_user_bonds" ON user_bonds;
DROP POLICY IF EXISTS "group_admins_manage_user_bonds" ON user_bonds;

CREATE POLICY "user_bonds_select_policy" ON user_bonds
FOR SELECT TO authenticated
USING (can_view_user_bond(user_id, auth.uid()));

CREATE POLICY "user_bonds_modify_policy" ON user_bonds
FOR ALL TO authenticated
USING (can_view_user_bond(user_id, auth.uid()))
WITH CHECK (can_view_user_bond(user_id, auth.uid()));

-- ETAPA 7: Substituir políticas RLS de groups
DROP POLICY IF EXISTS "groups_select_optimized" ON groups;

CREATE POLICY "groups_select_policy" ON groups
FOR SELECT TO authenticated
USING (can_view_group(id, auth.uid()));

-- ETAPA 8: Recriar política de courses simplificada
DROP POLICY IF EXISTS "courses_select_optimized" ON courses;

CREATE POLICY "courses_select_policy" ON courses
FOR SELECT TO authenticated
USING (
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid())::text)
  OR user_is_group_admin(auth.uid(), group_id)
  OR coordenador_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM user_bonds ub
    WHERE ub.user_id = auth.uid()
    AND ub.active = true
    AND (ub.course_id = courses.id OR ub.course_id IS NULL)
  )
);