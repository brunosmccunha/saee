-- ============================================
-- RLS Policies para paee_modules
-- Permitir acesso de Responsáveis, Estudantes, Coordenadores e Professores
-- ============================================

-- 1. Responsáveis podem ver módulos dos PAEEs de seus filhos menores
CREATE POLICY "Responsáveis podem ver módulos PAEE de filhos menores"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees p
    JOIN users student ON student.id = p.student_id
    JOIN users responsible ON responsible.id = student.responsible_id
    WHERE p.id = paee_modules.paee_id
      AND responsible.email = (auth.jwt() ->> 'email')
      AND DATE_PART('year', AGE(CURRENT_DATE, student.birth_date)) < 18
  )
);

-- 2. Estudantes podem ver módulos de seus próprios PAEEs
CREATE POLICY "Estudantes podem ver módulos de seus PAEEs"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees p
    JOIN users u ON u.id = p.student_id
    WHERE p.id = paee_modules.paee_id
      AND u.email = (auth.jwt() ->> 'email')
  )
);

-- 3. Coordenadores de curso podem ver módulos dos PAEEs dos cursos que coordenam
CREATE POLICY "Coordenadores podem ver módulos PAEE de seus cursos"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN peis p ON p.paee_id = pa.id
    JOIN courses c ON c.id = p.course_id
    JOIN users u ON u.id = c.coordenador_id
    WHERE pa.id = paee_modules.paee_id
      AND u.email = (auth.jwt() ->> 'email')
  )
);

-- 4. Professores podem ver módulos dos PAEEs de estudantes que lecionam
CREATE POLICY "Professores podem ver módulos PAEE de seus alunos"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN peis p ON p.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    JOIN users u ON u.id = ud.user_id
    WHERE pa.id = paee_modules.paee_id
      AND u.email = (auth.jwt() ->> 'email')
      AND ud.active = true
  )
);