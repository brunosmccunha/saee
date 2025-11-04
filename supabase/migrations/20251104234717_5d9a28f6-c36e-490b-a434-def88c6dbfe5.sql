-- ==========================================
-- FASE 1: Atualizar função can_user_view_pei()
-- ==========================================
CREATE OR REPLACE FUNCTION can_user_view_pei(user_email text, pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin global (Administração Geral) - PRIMEIRA VERIFICAÇÃO
    is_system_admin(user_email)
    OR
    -- Admin do grupo do PAEE - NOVO
    EXISTS (
      SELECT 1 
      FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users student ON student.id = pa.student_id
      JOIN user_bonds ub ON ub.user_id = student.id AND ub.active = true
      JOIN courses c ON c.id = ub.course_id
      JOIN users u ON u.email = user_email
      JOIN user_profiles up ON up.user_id = u.id
      JOIN profiles prof ON prof.id = up.profile_id
      WHERE p.id = pei_id
        AND prof.name = 'Administradores'
        AND prof.group_id = c.group_id
    )
    OR
    -- Coordenador do PEI
    EXISTS (
      SELECT 1 FROM peis p
      JOIN users u ON u.id = p.coordinator_id
      WHERE p.id = pei_id AND u.email = user_email
    )
    OR
    -- Professor que leciona disciplinas do PEI
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id
      WHERE pd.pei_id = pei_id 
        AND u.email = user_email
        AND ud.active = true
    )
    OR
    -- Estudante do PAEE
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = pei_id AND u.email = user_email
    )
    OR
    -- Responsável do estudante
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users student ON student.id = pa.student_id
      JOIN users responsible ON responsible.id = student.responsible_id
      WHERE p.id = pei_id AND responsible.email = user_email
    )
$$;

-- ==========================================
-- FASE 2: Atualizar policies de PEAs
-- ==========================================

-- Remover policies antigas
DROP POLICY IF EXISTS "peas_select_authenticated" ON peas;
DROP POLICY IF EXISTS "Coordenadores podem ver PEAs dos seus cursos" ON peas;
DROP POLICY IF EXISTS "Responsáveis podem ver PEAs dos menores" ON peas;

-- Criar policy específica e segura
CREATE POLICY "Usuários autorizados podem ver PEAs"
ON peas FOR SELECT
USING (
  -- Admin global - PRIMEIRA VERIFICAÇÃO
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  -- Admin do grupo
  EXISTS (
    SELECT 1 
    FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN user_bonds ub ON ub.user_id = student.id AND ub.active = true
    JOIN courses c ON c.id = ub.course_id
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE pd.id = peas.pei_discipline_id
      AND prof.name = 'Administradores'
      AND prof.group_id = c.group_id
  )
  OR
  -- Docente da disciplina
  teacher_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR
  -- Coordenador do curso
  EXISTS (
    SELECT 1 
    FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    WHERE pd.id = peas.pei_discipline_id
      AND user_is_course_coordinator(
        (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
        pei.course_id
      )
  )
  OR
  -- Responsável do estudante
  EXISTS (
    SELECT 1 
    FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE pd.id = peas.pei_discipline_id
      AND u.responsible_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

-- ==========================================
-- FASE 3: Atualizar policies de RAIs
-- ==========================================

-- Remover policy antiga
DROP POLICY IF EXISTS "rais_select_authenticated" ON rais;

-- Criar policy específica e segura
CREATE POLICY "Usuários autorizados podem ver RAIs"
ON rais FOR SELECT
USING (
  -- Admin global - PRIMEIRA VERIFICAÇÃO
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  -- Admin do grupo
  EXISTS (
    SELECT 1 
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN user_bonds ub ON ub.user_id = student.id AND ub.active = true
    JOIN courses c ON c.id = ub.course_id
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE pea.id = rais.pea_id
      AND prof.name = 'Administradores'
      AND prof.group_id = c.group_id
  )
  OR
  -- Docente da disciplina
  EXISTS (
    SELECT 1 FROM peas
    WHERE peas.id = rais.pea_id
      AND peas.teacher_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
  OR
  -- Coordenador do curso
  EXISTS (
    SELECT 1 
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    WHERE pea.id = rais.pea_id
      AND user_is_course_coordinator(
        (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
        pei.course_id
      )
  )
  OR
  -- Responsável do estudante
  EXISTS (
    SELECT 1 
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE pea.id = rais.pea_id
      AND u.responsible_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);