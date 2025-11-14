-- Remover policies existentes
DROP POLICY IF EXISTS "00_users_own_record_fast" ON users;
DROP POLICY IF EXISTS "01_admins_see_all_users" ON users;
DROP POLICY IF EXISTS "02_role_based_access" ON users;

-- Recriar policies com short-circuit interno
-- Policy 1: Admins veem todos + self-access
CREATE POLICY "01_admins_see_all_users" ON users
  FOR SELECT
  USING (
    id = auth.uid() 
    OR has_role(auth.uid(), 'system_admin'::app_role) 
    OR has_role(auth.uid(), 'clai_admin'::app_role)
  );

-- Policy 2: Role-based access + self-access
CREATE POLICY "02_role_based_access" ON users
  FOR SELECT
  USING (
    id = auth.uid()
    OR (has_role(auth.uid(), 'coordinator'::app_role) AND user_is_student_coordinator(auth.uid(), id))
    OR (has_role(auth.uid(), 'teacher'::app_role) AND user_is_student_teacher(auth.uid(), id))
    OR (has_role(auth.uid(), 'guardian'::app_role) AND responsible_id = auth.uid())
  );