-- FASE 1: Corrigir Permissões RLS (CRÍTICO)
-- =====================================================

-- 1.1. Políticas para ESTUDANTES verem seus próprios dados
-- --------------------------------------------------------

CREATE POLICY "Estudantes podem ver seus próprios PAEEs"
ON paees FOR SELECT
USING (
  student_id = (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
);

CREATE POLICY "Estudantes podem ver seus próprios PEIs"
ON peis FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
    AND pa.student_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

CREATE POLICY "Estudantes podem ver seus próprios PEAs"
ON peas FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pd.id = peas.pei_discipline_id
    AND pa.student_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

CREATE POLICY "Estudantes podem ver seus próprios RAIs"
ON rais FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE p.id = rais.pea_id
    AND pa.student_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

-- 1.2. Políticas para COORDENADORES verem PEAs/RAIs dos seus cursos
-- -------------------------------------------------------------------

CREATE POLICY "Coordenadores podem ver PEAs dos seus cursos"
ON peas FOR SELECT
USING (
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
);

CREATE POLICY "Coordenadores podem ver RAIs dos seus cursos"
ON rais FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    WHERE p.id = rais.pea_id
    AND user_is_course_coordinator(
      (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
      pei.course_id
    )
  )
);

-- 1.3. Políticas para PROFESSORES verem PAEE/PEI dos estudantes das suas disciplinas
-- -----------------------------------------------------------------------------------

CREATE POLICY "Professores podem ver PAEEs dos estudantes das suas disciplinas"
ON paees FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    WHERE pei.paee_id = paees.id
    AND user_is_discipline_teacher(
      (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
      pd.id
    )
  )
);

CREATE POLICY "Professores podem ver PEIs dos estudantes das suas disciplinas"
ON peis FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    WHERE pd.pei_id = peis.id
    AND user_is_discipline_teacher(
      (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
      pd.id
    )
  )
);

-- 1.4. Políticas para CLAI ver PEAs/RAIs do grupo
-- ------------------------------------------------

CREATE POLICY "CLAI pode ver PEAs do grupo"
ON peas FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pd.id = peas.pei_discipline_id
    AND user_has_profile_in_group(
      (auth.jwt() ->> 'email'::text),
      pa.group_id,
      'CLAI'::text
    )
  )
);

CREATE POLICY "CLAI pode ver RAIs do grupo"
ON rais FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE p.id = rais.pea_id
    AND user_has_profile_in_group(
      (auth.jwt() ->> 'email'::text),
      pa.group_id,
      'CLAI'::text
    )
  )
);