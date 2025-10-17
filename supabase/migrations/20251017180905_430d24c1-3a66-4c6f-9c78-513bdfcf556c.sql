-- Corrigir função de trigger para disciplinas com search_path
CREATE OR REPLACE FUNCTION public.prevent_discipline_deletion_with_teachers()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.discipline_has_teachers(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir uma disciplina com docentes cadastrados. Desative-a ao invés de excluir.';
  END IF;
  RETURN OLD;
END;
$$;

-- Corrigir função de trigger para cursos com search_path
CREATE OR REPLACE FUNCTION public.prevent_course_deletion_with_disciplines()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.course_has_disciplines(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir um curso com disciplinas cadastradas. Desative-o ao invés de excluir.';
  END IF;
  RETURN OLD;
END;
$$;