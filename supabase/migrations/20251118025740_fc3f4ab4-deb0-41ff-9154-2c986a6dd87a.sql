
-- =============================================
-- ROLLBACK COMPLETO: Restaurar políticas originais
-- =============================================

-- 1. RESTAURAR COURSES
DROP POLICY IF EXISTS "courses_select_simple" ON courses;

CREATE POLICY "courses_select_policy" ON courses
FOR SELECT
USING (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR (coordenador_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM user_bonds ub
    WHERE ub.user_id = auth.uid()
    AND ub.active = true
    AND (ub.course_id = courses.id OR ub.course_id IS NULL)
  )
);

-- 2. RESTAURAR PAEES UPDATE
DROP POLICY IF EXISTS "paees_update_simple" ON paees;

CREATE POLICY "unified_paees_update" ON paees
FOR UPDATE
USING (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR (student_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = paees.student_id
    AND u.responsible_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND p.name = 'CLAI'
    AND p.group_id = paees.group_id
  )
)
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND p.name = 'CLAI'
    AND p.group_id = paees.group_id
  )
);

-- 3. RESTAURAR USER_BONDS - versão mais permissiva
DROP POLICY IF EXISTS "user_bonds_select_policy" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_insert_policy" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_update_policy" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_delete_policy" ON user_bonds;

-- Política SELECT permissiva para debugging
CREATE POLICY "user_bonds_select_all" ON user_bonds
FOR SELECT
USING (
  is_system_admin(auth.uid())
  OR (user_id = auth.uid())
  OR true -- TEMPORÁRIO: permite todos verem para debug
);

-- Política INSERT
CREATE POLICY "user_bonds_insert_simple" ON user_bonds
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid())
  OR (user_id = auth.uid())
);

-- Política UPDATE
CREATE POLICY "user_bonds_update_simple" ON user_bonds
FOR UPDATE
USING (
  is_system_admin(auth.uid())
  OR (user_id = auth.uid())
);

-- Política DELETE
CREATE POLICY "user_bonds_delete_simple" ON user_bonds
FOR DELETE
USING (
  is_system_admin(auth.uid())
  OR (user_id = auth.uid())
);

COMMENT ON POLICY "user_bonds_select_all" ON user_bonds IS 
'TEMPORÁRIO: Política permissiva para debug - DEVE SER RESTRINGIDA';
