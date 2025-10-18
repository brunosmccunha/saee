-- Adicionar campos de nível e formação à tabela courses
ALTER TABLE public.courses 
ADD COLUMN nivel text,
ADD COLUMN formacao text;

-- Criar funções para verificar se há dados relacionados antes de excluir

-- Função para verificar se um curso tem anos associados
CREATE OR REPLACE FUNCTION public.course_has_years(course_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.course_years
    WHERE course_id = course_uuid
  )
$$;

-- Função para verificar se um ano tem semestres associados
CREATE OR REPLACE FUNCTION public.year_has_semesters(year_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.course_semesters
    WHERE course_year_id = year_uuid
  )
$$;

-- Função para verificar se um semestre tem disciplinas associadas
CREATE OR REPLACE FUNCTION public.semester_has_disciplines(semester_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.course_disciplines
    WHERE course_semester_id = semester_uuid
  )
$$;

-- Função para verificar se um curso está associado a algum PAEE
CREATE OR REPLACE FUNCTION public.course_has_paees(course_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.paees p
    INNER JOIN public.course_semesters cs ON p.course_semester_id = cs.id
    INNER JOIN public.course_years cy ON cs.course_year_id = cy.id
    WHERE cy.course_id = course_uuid
  )
$$;

-- Trigger para prevenir exclusão de curso com anos
CREATE OR REPLACE FUNCTION public.prevent_course_deletion_with_years()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF public.course_has_years(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir um curso que possui anos cadastrados. Desative-o ao invés de excluir.';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS prevent_course_deletion_with_years_trigger ON public.courses;
CREATE TRIGGER prevent_course_deletion_with_years_trigger
BEFORE DELETE ON public.courses
FOR EACH ROW
EXECUTE FUNCTION public.prevent_course_deletion_with_years();

-- Trigger para prevenir exclusão de ano com semestres
CREATE OR REPLACE FUNCTION public.prevent_year_deletion_with_semesters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF public.year_has_semesters(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir um ano que possui semestres cadastrados. Desative-o ao invés de excluir.';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS prevent_year_deletion_with_semesters_trigger ON public.course_years;
CREATE TRIGGER prevent_year_deletion_with_semesters_trigger
BEFORE DELETE ON public.course_years
FOR EACH ROW
EXECUTE FUNCTION public.prevent_year_deletion_with_semesters();

-- Trigger para prevenir exclusão de semestre com disciplinas
CREATE OR REPLACE FUNCTION public.prevent_semester_deletion_with_disciplines()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF public.semester_has_disciplines(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir um semestre que possui disciplinas cadastradas. Desative-o ao invés de excluir.';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS prevent_semester_deletion_with_disciplines_trigger ON public.course_semesters;
CREATE TRIGGER prevent_semester_deletion_with_disciplines_trigger
BEFORE DELETE ON public.course_semesters
FOR EACH ROW
EXECUTE FUNCTION public.prevent_semester_deletion_with_disciplines();