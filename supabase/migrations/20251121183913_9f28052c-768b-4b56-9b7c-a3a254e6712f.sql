-- ====================================================================
-- FASE ANDREA: Corrigir RLS para docentes com role='titular'
-- ====================================================================

-- 1. Ajustar RLS de paee_modules para permitir docentes (titular ou Docente)
DROP POLICY IF EXISTS "Professores: visualizar paee_modules dos alunos" ON paee_modules;

CREATE POLICY "Professores: visualizar paee_modules dos alunos"
ON paee_modules
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    WHERE pa.id = paee_modules.paee_id
      AND pea.teacher_id = auth.uid()
  )
  OR
  EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pa.id = paee_modules.paee_id
      AND ud.user_id = auth.uid()
      AND ud.role IN ('Docente', 'titular')
      AND ud.active = true
  )
);

-- 2. Ajustar RLS de rai_modules para permitir docentes visualizarem e editarem
DROP POLICY IF EXISTS "Docentes: acesso RAI modules" ON rai_modules;

CREATE POLICY "Docentes: acesso RAI modules"
ON rai_modules
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM rais rai
    JOIN peas pea ON pea.id = rai.pea_id
    WHERE rai.id = rai_modules.rai_id
      AND pea.teacher_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM rais rai
    JOIN peas pea ON pea.id = rai.pea_id
    WHERE rai.id = rai_modules.rai_id
      AND pea.teacher_id = auth.uid()
  )
);

-- 3. Garantir que docentes possam visualizar peas através de teacher_id
-- (A policy user_can_view_pea já deve cobrir isso, mas vamos garantir)
DROP POLICY IF EXISTS "Docentes visualizam próprios PEAs" ON peas;

CREATE POLICY "Docentes visualizam próprios PEAs"
ON peas
FOR SELECT
USING (teacher_id = auth.uid());

-- 4. Garantir que docentes possam visualizar rais através do teacher_id do PEA
DROP POLICY IF EXISTS "Docentes visualizam próprios RAIs" ON rais;

CREATE POLICY "Docentes visualizam próprios RAIs"
ON rais
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM peas
    WHERE peas.id = rais.pea_id
      AND peas.teacher_id = auth.uid()
  )
);