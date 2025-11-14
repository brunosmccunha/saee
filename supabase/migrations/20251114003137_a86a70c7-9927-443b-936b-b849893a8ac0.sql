-- Remover policies antigas individuais
DROP POLICY IF EXISTS "system_admins_see_all_users" ON users;
DROP POLICY IF EXISTS "clai_admins_see_all_users" ON users;
DROP POLICY IF EXISTS "coordinators_view_students" ON users;
DROP POLICY IF EXISTS "teachers_view_students" ON users;
DROP POLICY IF EXISTS "guardians_see_minors" ON users;

-- Criar policy consolidada para admins (system_admin + clai_admin)
CREATE POLICY "01_admins_see_all_users" ON users
  FOR SELECT
  USING (
    has_role(auth.uid(), 'system_admin'::app_role) 
    OR has_role(auth.uid(), 'clai_admin'::app_role)
  );

-- Criar policy consolidada para roles baseados em relação (coordinator, teacher, guardian)
CREATE POLICY "02_role_based_access" ON users
  FOR SELECT
  USING (
    (has_role(auth.uid(), 'coordinator'::app_role) AND user_is_student_coordinator(auth.uid(), id))
    OR (has_role(auth.uid(), 'teacher'::app_role) AND user_is_student_teacher(auth.uid(), id))
    OR (has_role(auth.uid(), 'guardian'::app_role) AND responsible_id = auth.uid())
  );