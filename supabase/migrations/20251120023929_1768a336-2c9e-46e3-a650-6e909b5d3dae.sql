-- ============================================
-- PASSO 1: Criar função segura para obter email do usuário atual
-- ============================================
CREATE OR REPLACE FUNCTION get_current_user_email()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  RETURN (SELECT email FROM auth.users WHERE id = auth.uid());
END;
$$;

-- ============================================
-- PASSO 2: Atualizar as 5 views que expõem auth.users
-- ============================================

-- 2.1: course_coordinators_safe_list
DROP VIEW IF EXISTS course_coordinators_safe_list CASCADE;
CREATE VIEW course_coordinators_safe_list AS
SELECT 
  u.id,
  u.name,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
    THEN u.email
    ELSE LEFT(u.email, 3) || '***@***'
  END AS email,
  u.type,
  u.identifier,
  u.created_at
FROM users u
JOIN user_profiles up ON up.user_id = u.id
JOIN profiles p ON p.id = up.profile_id
WHERE p.name = 'Coordenadores de Cursos'
  AND u.type = 'Docente'
  AND (
    u.id = auth.uid()
    OR is_system_admin(get_current_user_email())
    OR is_administracao_geral_member()
    OR is_group_admin_of_user(u.id)
  );

-- 2.2: teachers_safe_list
DROP VIEW IF EXISTS teachers_safe_list CASCADE;
CREATE VIEW teachers_safe_list AS
SELECT 
  u.id,
  u.name,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
    THEN u.email
    ELSE LEFT(u.email, 3) || '***@***'
  END AS email,
  u.type,
  u.identifier,
  u.created_at,
  ud.discipline_id,
  d.name as discipline_name,
  d.active as discipline_active
FROM users u
JOIN user_disciplines ud ON ud.user_id = u.id
JOIN disciplines d ON d.id = ud.discipline_id
WHERE u.type = 'Docente'
  AND ud.active = true
  AND (
    u.id = auth.uid()
    OR is_system_admin(get_current_user_email())
    OR is_administracao_geral_member()
    OR is_group_admin_of_user(u.id)
  );

-- 2.3: minor_students_without_responsible_safe_list
DROP VIEW IF EXISTS minor_students_without_responsible_safe_list CASCADE;
CREATE VIEW minor_students_without_responsible_safe_list AS
SELECT 
  u.id,
  u.name,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
    THEN u.email
    ELSE LEFT(u.email, 3) || '***@***'
  END AS email,
  u.type,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
    THEN u.identifier
    ELSE '***' || RIGHT(u.identifier, 3)
  END AS identifier,
  u.birth_date,
  u.created_at
FROM users u
WHERE u.type = 'Estudante'
  AND u.responsible_id IS NULL
  AND u.birth_date IS NOT NULL
  AND EXTRACT(YEAR FROM AGE(u.birth_date::timestamp with time zone)) < 18
  AND (
    u.id = auth.uid()
    OR is_system_admin(get_current_user_email())
    OR is_administracao_geral_member()
    OR is_group_admin_of_user(u.id)
  );

-- 2.4: students_with_paee_safe_list
DROP VIEW IF EXISTS students_with_paee_safe_list CASCADE;
CREATE VIEW students_with_paee_safe_list AS
SELECT 
  u.id,
  u.name,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
      OR u.responsible_id = auth.uid()
    THEN u.email
    ELSE LEFT(u.email, 3) || '***@***'
  END AS email,
  u.type,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
      OR u.responsible_id = auth.uid()
    THEN u.identifier
    ELSE '***' || RIGHT(u.identifier, 3)
  END AS identifier,
  u.birth_date,
  u.created_at,
  pa.id as paee_id,
  pa.status as paee_status
FROM users u
JOIN paees pa ON pa.student_id = u.id
WHERE u.type = 'Estudante'
  AND (
    u.id = auth.uid()
    OR is_system_admin(get_current_user_email())
    OR is_administracao_geral_member()
    OR u.responsible_id = auth.uid()
    OR is_coordinator_of_student(u.id)
    OR is_teacher_of_student(u.id)
  );

-- 2.5: module_contributors_safe_list
DROP VIEW IF EXISTS module_contributors_safe_list CASCADE;
CREATE VIEW module_contributors_safe_list AS
SELECT DISTINCT
  u.id,
  u.name,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
    THEN u.email
    ELSE LEFT(u.email, 3) || '***@***'
  END AS email,
  u.type,
  u.created_at
FROM users u
WHERE EXISTS (
  SELECT 1 FROM paee_modules pm WHERE pm.last_updated_by = u.id
  UNION
  SELECT 1 FROM pei_modules pim WHERE pim.last_updated_by = u.id
  UNION
  SELECT 1 FROM pea_modules pam WHERE pam.last_updated_by = u.id
  UNION
  SELECT 1 FROM rai_modules rm WHERE rm.last_updated_by = u.id
)
AND (
  u.id = auth.uid()
  OR is_system_admin(get_current_user_email())
  OR is_administracao_geral_member()
  OR is_group_admin_of_user(u.id)
);

-- ============================================
-- PASSO 3: Criar view users_safe_list com mascaramento
-- ============================================
DROP VIEW IF EXISTS users_safe_list CASCADE;
CREATE VIEW users_safe_list 
WITH (security_invoker = true) AS
SELECT 
  u.id,
  u.name,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
      OR u.responsible_id = auth.uid()
    THEN u.email
    ELSE LEFT(u.email, 3) || '***@***'
  END AS email,
  CASE 
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
      OR u.responsible_id = auth.uid()
    THEN u.identifier
    ELSE '***' || RIGHT(u.identifier, 3)
  END AS identifier,
  u.type,
  CASE
    WHEN u.id = auth.uid() 
      OR is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
      OR u.responsible_id = auth.uid()
    THEN u.birth_date
    ELSE NULL
  END AS birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u
WHERE 
  u.id = auth.uid()
  OR is_system_admin(get_current_user_email())
  OR is_administracao_geral_member()
  OR u.responsible_id = auth.uid()
  OR (EXISTS (
    SELECT 1 FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id
    WHERE ub.user_id = u.id 
      AND c.coordenador_id = auth.uid()
  ))
  OR (EXISTS (
    SELECT 1 FROM user_disciplines ud
    JOIN pei_disciplines pd ON pd.discipline_id = ud.discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE ud.user_id = auth.uid()
      AND pa.student_id = u.id
  ));

-- ============================================
-- PASSO 4: Remover coluna code da tabela activation_codes
-- ============================================

-- Garantir que todos os códigos tenham hash antes de remover a coluna
UPDATE activation_codes 
SET code_hash = encode(digest(code, 'sha256'), 'hex')
WHERE code_hash IS NULL;

-- Dropar a coluna code
ALTER TABLE activation_codes DROP COLUMN IF EXISTS code;

-- ============================================
-- PASSO 5: Atualizar view activation_codes_safe_list
-- ============================================
DROP VIEW IF EXISTS activation_codes_safe_list CASCADE;
CREATE VIEW activation_codes_safe_list AS
SELECT 
  id,
  '****' || RIGHT(code_hash, 4) AS code_preview,
  user_id,
  created_by,
  expires_at,
  used_at,
  created_at,
  CASE 
    WHEN used_at IS NOT NULL THEN 'used'
    WHEN expires_at < NOW() THEN 'expired'
    ELSE 'pending'
  END AS status
FROM activation_codes
WHERE 
  is_system_admin(get_current_user_email())
  OR is_administracao_geral_member()
  OR created_by = auth.uid();

-- ============================================
-- PASSO 6: Adicionar RLS em deadline_alerts_view (se existir como tabela)
-- ============================================
-- Nota: deadline_alerts_view provavelmente é uma view, não uma tabela
-- Views herdam RLS da tabela base, então vamos garantir que a tabela deadline_alerts tenha RLS

-- Verificar se já existe policy e criar se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'deadline_alerts' 
    AND policyname = 'view_own_deadline_alerts'
  ) THEN
    CREATE POLICY view_own_deadline_alerts ON deadline_alerts
    FOR SELECT
    TO authenticated
    USING (
      is_system_admin(get_current_user_email())
      OR is_administracao_geral_member()
      OR responsavel_id = auth.uid()
      OR coordenador_id = auth.uid()
    );
  END IF;
END $$;