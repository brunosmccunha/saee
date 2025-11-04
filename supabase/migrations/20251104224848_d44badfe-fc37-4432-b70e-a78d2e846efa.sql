-- Criar política RLS para permitir leitura de RAIs por usuários autenticados
-- Isso resolve o problema de contagem zero na aba de dados consolidados

CREATE POLICY "Allow authenticated users to read RAIs"
ON rais FOR SELECT
TO authenticated
USING (
  -- Admin global pode ver tudo
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  -- Professor da disciplina pode ver seus RAIs
  user_is_pea_discipline_teacher(auth.uid(), pea_id)
  OR
  -- Coordenador do curso pode ver RAIs do curso
  EXISTS (
    SELECT 1
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    WHERE p.id = rais.pea_id
      AND c.coordenador_id = auth.uid()
  )
  OR
  -- Estudante pode ver seus próprios RAIs
  EXISTS (
    SELECT 1
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE p.id = rais.pea_id
      AND pa.student_id = auth.uid()
  )
);