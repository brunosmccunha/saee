
-- Criar política para professores visualizarem estudantes das suas disciplinas
-- Isso permite que professores vejam dados dos estudantes com quem compartilham disciplinas ativas

CREATE POLICY "teachers_view_students_same_disciplines"
ON public.users
FOR SELECT
TO authenticated
USING (
  type = 'Estudante'
  AND EXISTS (
    SELECT 1
    FROM user_disciplines ud_teacher
    JOIN user_disciplines ud_student ON ud_student.discipline_id = ud_teacher.discipline_id
    WHERE ud_teacher.user_id = auth.uid()
      AND ud_student.user_id = users.id
      AND ud_teacher.active = true
      AND ud_student.active = true
  )
);

COMMENT ON POLICY "teachers_view_students_same_disciplines" ON public.users IS 
'Permite que professores visualizem dados dos estudantes que estão matriculados em disciplinas que eles lecionam';
