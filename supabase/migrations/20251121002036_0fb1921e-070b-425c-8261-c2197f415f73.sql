-- ========================================
-- CORREÇÃO DE SEGURANÇA: Views *_safe_list
-- Solução: Recriar como SECURITY INVOKER
-- ========================================

-- 1. activation_codes_safe_list
DROP VIEW IF EXISTS activation_codes_safe_list CASCADE;

CREATE VIEW activation_codes_safe_list
WITH (security_invoker = true)
AS
SELECT 
  ac.id,
  ac.code_hash,
  ac.created_at,
  ac.expires_at,
  ac.used_at,
  ac.user_id,
  u.email as user_email,
  u.name as user_name,
  u.identifier as user_identifier,
  ac.created_by,
  creator.name as created_by_name
FROM activation_codes ac
JOIN users u ON u.id = ac.user_id
JOIN users creator ON creator.id = ac.created_by;

-- 2. course_coordinators_safe_list
DROP VIEW IF EXISTS course_coordinators_safe_list CASCADE;

CREATE VIEW course_coordinators_safe_list
WITH (security_invoker = true)
AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u
WHERE EXISTS (
  SELECT 1 FROM user_bonds ub
  WHERE ub.user_id = u.id
  AND ub.type = 'Docente'
)
AND EXISTS (
  SELECT 1 FROM user_profiles up
  WHERE up.user_id = u.id
  AND up.profile_id IN (
    SELECT id FROM profiles WHERE name = 'Coordenadores de Cursos'
  )
);

-- 3. minor_students_without_responsible_safe_list
DROP VIEW IF EXISTS minor_students_without_responsible_safe_list CASCADE;

CREATE VIEW minor_students_without_responsible_safe_list
WITH (security_invoker = true)
AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u
WHERE u.type = 'Estudante'
AND u.birth_date IS NOT NULL
AND EXTRACT(YEAR FROM AGE(CURRENT_DATE, u.birth_date)) < 18
AND u.responsible_id IS NULL;

-- 4. module_contributors_safe_list
DROP VIEW IF EXISTS module_contributors_safe_list CASCADE;

CREATE VIEW module_contributors_safe_list
WITH (security_invoker = true)
AS
SELECT DISTINCT
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u
WHERE EXISTS (
  SELECT 1 FROM module_edit_history meh
  WHERE meh.editor_id = u.id
);

-- 5. students_with_paee_safe_list
DROP VIEW IF EXISTS students_with_paee_safe_list CASCADE;

CREATE VIEW students_with_paee_safe_list
WITH (security_invoker = true)
AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change,
  p.id as paee_id,
  p.status as paee_status,
  p.created_at as paee_created_at
FROM users u
JOIN paees p ON p.student_id = u.id
WHERE u.type = 'Estudante';

-- 6. teachers_safe_list
DROP VIEW IF EXISTS teachers_safe_list CASCADE;

CREATE VIEW teachers_safe_list
WITH (security_invoker = true)
AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u
WHERE EXISTS (
  SELECT 1 FROM user_bonds ub
  WHERE ub.user_id = u.id
  AND ub.type = 'Docente'
);

-- 7. users_safe_list
DROP VIEW IF EXISTS users_safe_list CASCADE;

CREATE VIEW users_safe_list
WITH (security_invoker = true)
AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u;

-- ========================================
-- EXPLICAÇÃO DA SOLUÇÃO
-- ========================================
-- Com security_invoker = true, as views herdam as políticas RLS
-- das tabelas base (users, activation_codes, etc.)
-- 
-- ✅ Usuários não autenticados: BLOQUEADOS pelas políticas RLS da tabela users
-- ✅ Usuários autenticados: Veem apenas dados permitidos pelas políticas RLS
-- ✅ Admins: Acesso completo conforme políticas RLS da tabela users
-- 
-- Esta é a solução correta e segura para views no PostgreSQL
-- ========================================