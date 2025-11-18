
-- =============================================
-- FIX CRÍTICO: Corrigir recursões em courses, paees e user_bonds
-- =============================================

-- 1. FIX COURSES: Remover política recursiva
DROP POLICY IF EXISTS "courses_select_policy" ON courses;

CREATE POLICY "courses_select_simple" ON courses
FOR SELECT
USING (
  is_system_admin(auth.uid())
  OR (coordenador_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND p.group_id = courses.group_id
  )
);

-- 2. FIX PAEES UPDATE: Remover uso de user_can_access_paee
DROP POLICY IF EXISTS "unified_paees_update" ON paees;

CREATE POLICY "paees_update_simple" ON paees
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

COMMENT ON POLICY "courses_select_simple" ON courses IS 
'Permite visualizar cursos sem recursão';

COMMENT ON POLICY "paees_update_simple" ON paees IS 
'Permite atualizar PAEEs sem usar funções recursivas';
