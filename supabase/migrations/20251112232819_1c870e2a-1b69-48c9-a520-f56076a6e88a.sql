-- ========================================
-- MIGRATION PARTE 2 (FINAL): Migrar dados e criar políticas RLS
-- ========================================

-- 1. Adicionar constraint UNIQUE se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'user_roles_user_id_role_key' 
    AND conrelid = 'user_roles'::regclass
  ) THEN
    ALTER TABLE user_roles ADD CONSTRAINT user_roles_user_id_role_key UNIQUE (user_id, role);
  END IF;
END $$;

-- 2. Recriar função has_role()
CREATE OR REPLACE FUNCTION has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 3. Migrar dados SOMENTE de users que existem em auth.users
INSERT INTO user_roles (user_id, role)
SELECT DISTINCT 
  u.id,  -- usar u.id que é o auth.users.id
  CASE 
    WHEN g.name = 'Administração Geral' AND p.name IN ('Administrador', 'Administradores') THEN 'system_admin'::app_role
    WHEN p.name = 'CLAI' THEN 'clai_admin'::app_role
    WHEN p.name = 'Coordenadores de Cursos' THEN 'coordinator'::app_role
    WHEN p.name = 'Professores' THEN 'teacher'::app_role
    WHEN p.name = 'Estudantes' THEN 'student'::app_role
    ELSE NULL
  END as role
FROM user_profiles up
JOIN profiles p ON p.id = up.profile_id
JOIN groups g ON g.id = p.group_id
JOIN users u ON u.id = up.user_id
JOIN auth.users au ON au.id = u.id  -- Garantir que existe em auth.users
WHERE CASE 
  WHEN g.name = 'Administração Geral' AND p.name IN ('Administrador', 'Administradores') THEN TRUE
  WHEN p.name = 'CLAI' THEN TRUE
  WHEN p.name = 'Coordenadores de Cursos' THEN TRUE
  WHEN p.name = 'Professores' THEN TRUE
  WHEN p.name = 'Estudantes' THEN TRUE
  ELSE FALSE
END
ON CONFLICT (user_id, role) DO NOTHING;

-- Mapear responsáveis
INSERT INTO user_roles (user_id, role)
SELECT DISTINCT u.id, 'guardian'::app_role
FROM users u
JOIN auth.users au ON au.id = u.id
WHERE u.type = 'Responsável'
ON CONFLICT (user_id, role) DO NOTHING;

-- 4. Remover políticas temporárias
DROP POLICY IF EXISTS "users_own_only" ON users;
DROP POLICY IF EXISTS "paees_temp_select" ON paees;
DROP POLICY IF EXISTS "user_profiles_temp_select" ON user_profiles;
DROP POLICY IF EXISTS "peis_temp_select" ON peis;
DROP POLICY IF EXISTS "disciplines_temp_select" ON disciplines;

-- 5. USERS
CREATE POLICY "system_admins_see_all_users" ON users
FOR SELECT USING (has_role(auth.uid(), 'system_admin'));

CREATE POLICY "clai_admins_see_all_users" ON users
FOR SELECT USING (has_role(auth.uid(), 'clai_admin'));

CREATE POLICY "coordinators_see_course_students" ON users
FOR SELECT USING (
  has_role(auth.uid(), 'coordinator') AND
  EXISTS (
    SELECT 1 FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id
    WHERE ub.user_id = users.id
      AND c.coordenador_id = auth.uid()
      AND ub.active = true
  )
);

CREATE POLICY "teachers_see_discipline_students" ON users
FOR SELECT USING (
  has_role(auth.uid(), 'teacher') AND
  EXISTS (
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pa.student_id = users.id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
);

CREATE POLICY "users_see_own_record" ON users
FOR SELECT USING (id = auth.uid());

CREATE POLICY "guardians_see_minors" ON users
FOR SELECT USING (
  has_role(auth.uid(), 'guardian') AND
  responsible_id = auth.uid()
);

CREATE POLICY "admins_manage_users" ON users
FOR ALL USING (
  has_role(auth.uid(), 'system_admin') OR
  has_role(auth.uid(), 'clai_admin')
);

-- 6. USER_PROFILES
CREATE POLICY "admins_manage_profiles" ON user_profiles
FOR ALL USING (
  has_role(auth.uid(), 'system_admin') OR
  has_role(auth.uid(), 'clai_admin')
);

CREATE POLICY "users_see_own_profiles" ON user_profiles
FOR SELECT USING (user_id = auth.uid());

-- 7. PAEES
CREATE POLICY "admins_see_all_paees" ON paees
FOR SELECT USING (
  has_role(auth.uid(), 'system_admin') OR
  has_role(auth.uid(), 'clai_admin')
);

CREATE POLICY "coordinators_see_course_paees" ON paees
FOR SELECT USING (
  has_role(auth.uid(), 'coordinator') AND
  EXISTS (
    SELECT 1 FROM courses c
    WHERE c.group_id = paees.group_id
      AND c.coordenador_id = auth.uid()
  )
);

CREATE POLICY "teachers_see_student_paees" ON paees
FOR SELECT USING (
  has_role(auth.uid(), 'teacher') AND
  EXISTS (
    SELECT 1 FROM peis p
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE p.paee_id = paees.id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
);

CREATE POLICY "students_see_own_paee" ON paees
FOR SELECT USING (
  has_role(auth.uid(), 'student') AND
  student_id = auth.uid()
);

CREATE POLICY "guardians_see_minor_paees" ON paees
FOR SELECT USING (
  has_role(auth.uid(), 'guardian') AND
  EXISTS (
    SELECT 1 FROM users 
    WHERE id = paees.student_id 
      AND responsible_id = auth.uid()
  )
);

CREATE POLICY "admins_manage_paees" ON paees
FOR ALL USING (
  has_role(auth.uid(), 'system_admin') OR
  has_role(auth.uid(), 'clai_admin')
);

-- 8. PEIS
CREATE POLICY "admins_see_all_peis" ON peis
FOR SELECT USING (
  has_role(auth.uid(), 'system_admin') OR
  has_role(auth.uid(), 'clai_admin')
);

CREATE POLICY "coordinators_see_course_peis" ON peis
FOR SELECT USING (
  has_role(auth.uid(), 'coordinator') AND
  EXISTS (
    SELECT 1 FROM courses c
    WHERE c.id = peis.course_id
      AND c.coordenador_id = auth.uid()
  )
);

CREATE POLICY "teachers_see_discipline_peis" ON peis
FOR SELECT USING (
  has_role(auth.uid(), 'teacher') AND
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = peis.id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
);

CREATE POLICY "students_see_own_peis" ON peis
FOR SELECT USING (
  has_role(auth.uid(), 'student') AND
  EXISTS (
    SELECT 1 FROM paees
    WHERE paees.id = peis.paee_id
      AND paees.student_id = auth.uid()
  )
);

CREATE POLICY "guardians_see_minor_peis" ON peis
FOR SELECT USING (
  has_role(auth.uid(), 'guardian') AND
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = peis.paee_id
      AND u.responsible_id = auth.uid()
  )
);

CREATE POLICY "coordinators_manage_course_peis" ON peis
FOR ALL USING (
  has_role(auth.uid(), 'coordinator') AND
  EXISTS (
    SELECT 1 FROM courses c
    WHERE c.id = peis.course_id
      AND c.coordenador_id = auth.uid()
  )
);

CREATE POLICY "admins_manage_peis" ON peis
FOR ALL USING (
  has_role(auth.uid(), 'system_admin') OR
  has_role(auth.uid(), 'clai_admin')
);

-- 9. DISCIPLINES
CREATE POLICY "authenticated_see_active_disciplines" ON disciplines
FOR SELECT USING (
  auth.uid() IS NOT NULL AND active = true
);

CREATE POLICY "admins_see_all_disciplines" ON disciplines
FOR SELECT USING (
  has_role(auth.uid(), 'system_admin') OR
  has_role(auth.uid(), 'clai_admin')
);

CREATE POLICY "admins_manage_disciplines" ON disciplines
FOR ALL USING (
  has_role(auth.uid(), 'system_admin') OR
  has_role(auth.uid(), 'clai_admin')
);

CREATE POLICY "coordinators_manage_course_disciplines" ON disciplines
FOR ALL USING (
  has_role(auth.uid(), 'coordinator') AND
  EXISTS (
    SELECT 1 FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.discipline_id = disciplines.id
      AND c.coordenador_id = auth.uid()
  )
);