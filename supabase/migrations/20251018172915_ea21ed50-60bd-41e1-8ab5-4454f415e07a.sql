-- Primeiro remover a constraint CHECK existente se houver
ALTER TABLE public.course_semesters 
DROP CONSTRAINT IF EXISTS course_semesters_turno_check;

-- Alterar o campo turno para aceitar múltiplos turnos
ALTER TABLE public.course_semesters 
ALTER COLUMN turno TYPE text[] USING 
  CASE 
    WHEN turno IS NULL THEN NULL
    ELSE ARRAY[turno::text]
  END;

COMMENT ON COLUMN public.course_semesters.turno IS 'Array de turnos: Matutino, Vespertino, Noturno, Integral';