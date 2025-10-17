-- Adicionar campo active em courses e disciplines para soft delete
ALTER TABLE public.courses 
ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;

ALTER TABLE public.disciplines 
ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;

-- Criar função para verificar se uma disciplina tem docentes
CREATE OR REPLACE FUNCTION public.discipline_has_teachers(discipline_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_disciplines
    WHERE discipline_id = discipline_uuid
  )
$$;

-- Criar função para verificar se um curso tem disciplinas
CREATE OR REPLACE FUNCTION public.course_has_disciplines(course_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.course_disciplines
    WHERE course_id = course_uuid
  )
$$;

-- Criar trigger para impedir exclusão de disciplina com docentes
CREATE OR REPLACE FUNCTION public.prevent_discipline_deletion_with_teachers()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF public.discipline_has_teachers(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir uma disciplina com docentes cadastrados. Desative-a ao invés de excluir.';
  END IF;
  RETURN OLD;
END;
$$;

CREATE TRIGGER check_discipline_deletion
BEFORE DELETE ON public.disciplines
FOR EACH ROW
EXECUTE FUNCTION public.prevent_discipline_deletion_with_teachers();

-- Criar trigger para impedir exclusão de curso com disciplinas
CREATE OR REPLACE FUNCTION public.prevent_course_deletion_with_disciplines()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF public.course_has_disciplines(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir um curso com disciplinas cadastradas. Desative-o ao invés de excluir.';
  END IF;
  RETURN OLD;
END;
$$;

CREATE TRIGGER check_course_deletion
BEFORE DELETE ON public.courses
FOR EACH ROW
EXECUTE FUNCTION public.prevent_course_deletion_with_disciplines();