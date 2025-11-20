-- ========================================
-- CORREÇÃO: Recriar views sem get_user_email_by_id
-- Problema: função não existe, causando erro interno
-- Solução: usar auth.users diretamente
-- ========================================

-- 1. Dropar views problemáticas
DROP VIEW IF EXISTS course_coordinators_safe_list CASCADE;
DROP VIEW IF EXISTS teachers_safe_list CASCADE;
DROP VIEW IF EXISTS minor_students_without_responsible_safe_list CASCADE;
DROP VIEW IF EXISTS students_with_paee_safe_list CASCADE;
DROP VIEW IF EXISTS module_contributors_safe_list CASCADE;

-- 2. Recriar course_coordinators_safe_list
CREATE VIEW course_coordinators_safe_list
WITH (security_invoker = false) AS
SELECT DISTINCT
  u.id,
  u.name,
  u.email,
  p.group_id
FROM users u
INNER JOIN user_bonds ub ON ub.user_id = u.id
INNER JOIN user_profiles up ON up.user_id = u.id
INNER JOIN profiles p ON p.id = up.profile_id
WHERE 
  ub.type = 'Docente'
  AND ub.active = true
  AND p.name = 'Coordenadores de Cursos'
  AND (
    is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
    OR user_is_group_admin(auth.uid(), p.group_id)
    OR has_role(auth.uid(), 'coordinator')
  );

-- 3. Recriar teachers_safe_list
CREATE VIEW teachers_safe_list
WITH (security_invoker = false) AS
SELECT DISTINCT
  u.id,
  u.name,
  u.email,
  d.id as discipline_id,
  d.name as discipline_name,
  p.group_id
FROM users u
INNER JOIN user_disciplines ud ON ud.user_id = u.id
INNER JOIN disciplines d ON d.id = ud.discipline_id
INNER JOIN user_profiles up ON up.user_id = u.id
INNER JOIN profiles p ON p.id = up.profile_id
WHERE 
  ud.active = true
  AND (
    is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
    OR user_is_group_admin(auth.uid(), p.group_id)
    OR has_role(auth.uid(), 'coordinator')
  );

-- 4. Recriar minor_students_without_responsible_safe_list
CREATE VIEW minor_students_without_responsible_safe_list
WITH (security_invoker = false) AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.birth_date
FROM users u
WHERE 
  u.type = 'Estudante'
  AND u.responsible_id IS NULL
  AND u.birth_date IS NOT NULL
  AND EXTRACT(YEAR FROM AGE(u.birth_date::timestamp with time zone)) < 18
  AND (
    is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
    OR EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = auth.uid()
        AND p.name IN ('Administradores', 'CLAI')
    )
  );

-- 5. Recriar students_with_paee_safe_list
CREATE VIEW students_with_paee_safe_list
WITH (security_invoker = false) AS
SELECT DISTINCT
  u.id,
  u.name,
  u.email,
  u.identifier,
  pa.id as paee_id,
  pa.status as paee_status,
  p.group_id
FROM users u
INNER JOIN paees pa ON pa.student_id = u.id
INNER JOIN user_profiles up ON up.user_id = u.id
INNER JOIN profiles p ON p.id = up.profile_id
WHERE 
  u.type = 'Estudante'
  AND (
    is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
    OR user_is_group_admin(auth.uid(), p.group_id)
    OR pa.student_id = auth.uid()
    OR u.responsible_id = auth.uid()
    OR user_can_view_paee(pa.id)
  );

-- 6. Recriar module_contributors_safe_list
CREATE VIEW module_contributors_safe_list
WITH (security_invoker = false) AS
SELECT DISTINCT
  u.id,
  u.name,
  u.email,
  meh.module_id,
  meh.module_type,
  meh.edited_at
FROM users u
INNER JOIN module_edit_history meh ON meh.editor_id = u.id
WHERE 
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
  OR meh.editor_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
  );