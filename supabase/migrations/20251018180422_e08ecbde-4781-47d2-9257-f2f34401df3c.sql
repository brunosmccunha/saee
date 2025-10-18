-- Limpar dados das tabelas de cursos para evitar erros
DELETE FROM public.course_disciplines;
DELETE FROM public.course_semesters;
DELETE FROM public.course_years;
DELETE FROM public.courses;

-- Remover constraint de unicidade do código de disciplina para permitir códigos duplicados em contextos diferentes
ALTER TABLE public.disciplines DROP CONSTRAINT IF EXISTS disciplines_code_key;

-- Criar constraint de unicidade composta: código deve ser único por grupo
-- Isso permite que diferentes grupos usem o mesmo código
CREATE UNIQUE INDEX IF NOT EXISTS disciplines_code_group_idx 
ON public.disciplines(code, COALESCE(group_id, '00000000-0000-0000-0000-000000000000'::uuid));