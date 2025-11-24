-- Criar função SECURITY DEFINER para verificar se professor tem PEA para estudante
-- Isso evita recursão RLS ao verificar o vínculo professor-estudante via PEAs

CREATE OR REPLACE FUNCTION public.teacher_has_pea_for_student(
  _teacher_id UUID,
  _student_id UUID
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pea.teacher_id = _teacher_id
      AND pa.student_id = _student_id
  );
$$;

COMMENT ON FUNCTION public.teacher_has_pea_for_student(UUID, UUID) IS 
'Verifica se um professor tem PEA (Plano Educacional Adaptado) cadastrado para um estudante específico';

-- Criar política para professores visualizarem estudantes via PEAs
-- Complementa a policy de disciplinas, cobrindo casos onde o vínculo é via PEA

CREATE POLICY "teachers_view_students_with_pea"
ON public.users
FOR SELECT
TO authenticated
USING (
  type = 'Estudante'
  AND teacher_has_pea_for_student(auth.uid(), users.id)
);

COMMENT ON POLICY "teachers_view_students_with_pea" ON public.users IS 
'Permite que professores visualizem estudantes para os quais têm PEAs (Planos Educacionais Adaptados) cadastrados';