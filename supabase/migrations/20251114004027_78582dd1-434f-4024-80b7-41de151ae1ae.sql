-- ROLLBACK COMPLETO: Reverter para policies originais que funcionavam

-- Dropar policies consolidadas que causaram problemas
DROP POLICY IF EXISTS "01_admins_see_all_users" ON users;
DROP POLICY IF EXISTS "02_role_based_access" ON users;
DROP POLICY IF EXISTS "00_users_own_record_fast" ON users;

-- Recriar as 6 policies originais que funcionavam perfeitamente
CREATE POLICY "system_admins_see_all_users" ON users
  FOR SELECT USING (has_role(auth.uid(), 'system_admin'::app_role));

CREATE POLICY "clai_admins_see_all_users" ON users
  FOR SELECT USING (has_role(auth.uid(), 'clai_admin'::app_role));

CREATE POLICY "coordinators_view_students" ON users
  FOR SELECT USING (
    has_role(auth.uid(), 'coordinator'::app_role) 
    AND user_is_student_coordinator(auth.uid(), id)
  );

CREATE POLICY "teachers_view_students" ON users
  FOR SELECT USING (
    has_role(auth.uid(), 'teacher'::app_role) 
    AND user_is_student_teacher(auth.uid(), id)
  );

CREATE POLICY "guardians_see_minors" ON users
  FOR SELECT USING (
    has_role(auth.uid(), 'guardian'::app_role) 
    AND responsible_id = auth.uid()
  );

CREATE POLICY "users_see_own_record" ON users
  FOR SELECT USING (id = auth.uid());