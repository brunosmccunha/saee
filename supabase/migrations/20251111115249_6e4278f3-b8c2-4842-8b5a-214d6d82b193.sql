-- Adicionar política RLS para responsáveis verem disciplinas dos PEIs de menores
CREATE POLICY "Responsáveis podem ver disciplinas dos PEIs de menores"
ON disciplines
FOR SELECT
USING (
  -- Responsável pode ver disciplinas vinculadas a PEIs de estudantes menores
  EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN users responsible ON responsible.id = student.responsible_id
    WHERE pd.discipline_id = disciplines.id
      AND responsible.email = (auth.jwt() ->> 'email'::text)
      AND student.birth_date IS NOT NULL
      AND EXTRACT(YEAR FROM AGE(student.birth_date)) < 18
  )
);