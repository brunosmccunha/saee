-- Reestruturar tabelas de cursos para suportar hierarquia curso -> anos -> semestres
-- Versão 2: ordem corrigida

-- 1. Renomear tabela courses para course_semesters (backup temporário)
ALTER TABLE IF EXISTS public.courses RENAME TO course_semesters_old;

-- 2. Criar nova estrutura de cursos
CREATE TABLE IF NOT EXISTS public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  group_id uuid REFERENCES public.groups(id),
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- 3. Criar tabela de anos dos cursos
CREATE TABLE IF NOT EXISTS public.course_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  year integer NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(course_id, year)
);

-- 4. Criar tabela de semestres dos anos
CREATE TABLE IF NOT EXISTS public.course_semesters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_year_id uuid NOT NULL REFERENCES public.course_years(id) ON DELETE CASCADE,
  semester integer NOT NULL CHECK (semester IN (1, 2)),
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(course_year_id, semester)
);

-- 5. Migrar dados existentes ANTES de alterar as foreign keys
-- Primeiro, criar cursos únicos
INSERT INTO public.courses (name, group_id, active)
SELECT DISTINCT ON (name, COALESCE(group_id::text, 'null'))
  name, 
  group_id, 
  active
FROM public.course_semesters_old;

-- Criar anos para cada curso
INSERT INTO public.course_years (course_id, year, active)
SELECT DISTINCT 
  c.id,
  old.year,
  old.active
FROM public.course_semesters_old old
JOIN public.courses c ON c.name = old.name 
  AND (c.group_id = old.group_id OR (c.group_id IS NULL AND old.group_id IS NULL));

-- Criar semestres para cada ano
INSERT INTO public.course_semesters (course_year_id, semester, active)
SELECT DISTINCT
  cy.id,
  old.semester,
  old.active
FROM public.course_semesters_old old
JOIN public.courses c ON c.name = old.name 
  AND (c.group_id = old.group_id OR (c.group_id IS NULL AND old.group_id IS NULL))
JOIN public.course_years cy ON cy.course_id = c.id AND cy.year = old.year;

-- 6. Adicionar coluna temporária para mapeamento
ALTER TABLE public.course_semesters_old ADD COLUMN IF NOT EXISTS new_semester_id uuid;

-- Preencher o mapeamento
UPDATE public.course_semesters_old old
SET new_semester_id = cs.id
FROM public.courses c
JOIN public.course_years cy ON cy.course_id = c.id
JOIN public.course_semesters cs ON cs.course_year_id = cy.id
WHERE c.name = old.name 
  AND (c.group_id = old.group_id OR (c.group_id IS NULL AND old.group_id IS NULL))
  AND cy.year = old.year
  AND cs.semester = old.semester;

-- 7. Atualizar course_disciplines
ALTER TABLE IF EXISTS public.course_disciplines 
  DROP CONSTRAINT IF EXISTS course_disciplines_course_id_fkey;

-- Adicionar nova coluna
ALTER TABLE public.course_disciplines 
  ADD COLUMN IF NOT EXISTS new_course_semester_id uuid;

-- Preencher com os novos IDs
UPDATE public.course_disciplines cd
SET new_course_semester_id = old.new_semester_id
FROM public.course_semesters_old old
WHERE cd.course_id = old.id;

-- Remover coluna antiga e renomear nova
ALTER TABLE public.course_disciplines DROP COLUMN IF EXISTS course_id;
ALTER TABLE public.course_disciplines RENAME COLUMN new_course_semester_id TO course_semester_id;

-- Adicionar constraint
ALTER TABLE public.course_disciplines 
  ADD CONSTRAINT course_disciplines_course_semester_id_fkey 
  FOREIGN KEY (course_semester_id) REFERENCES public.course_semesters(id) ON DELETE CASCADE;

-- 8. Atualizar paees
ALTER TABLE IF EXISTS public.paees 
  DROP CONSTRAINT IF EXISTS paees_course_id_fkey;

-- Adicionar nova coluna
ALTER TABLE public.paees 
  ADD COLUMN IF NOT EXISTS new_course_semester_id uuid;

-- Preencher com os novos IDs
UPDATE public.paees p
SET new_course_semester_id = old.new_semester_id
FROM public.course_semesters_old old
WHERE p.course_id = old.id;

-- Remover coluna antiga e renomear nova
ALTER TABLE public.paees DROP COLUMN IF EXISTS course_id;
ALTER TABLE public.paees RENAME COLUMN new_course_semester_id TO course_semester_id;

-- Adicionar constraint
ALTER TABLE public.paees 
  ADD CONSTRAINT paees_course_semester_id_fkey 
  FOREIGN KEY (course_semester_id) REFERENCES public.course_semesters(id) ON DELETE CASCADE;

-- 9. Remover tabela antiga
DROP TABLE IF EXISTS public.course_semesters_old;

-- 10. Habilitar RLS nas novas tabelas
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_semesters ENABLE ROW LEVEL SECURITY;

-- 11. Criar políticas RLS
CREATE POLICY "Todos podem ver cursos"
  ON public.courses FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "Todos podem inserir cursos"
  ON public.courses FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "Todos podem atualizar cursos"
  ON public.courses FOR UPDATE
  TO authenticated USING (true);

CREATE POLICY "Todos podem deletar cursos"
  ON public.courses FOR DELETE
  TO authenticated USING (true);

CREATE POLICY "Todos podem ver anos"
  ON public.course_years FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "Todos podem inserir anos"
  ON public.course_years FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "Todos podem atualizar anos"
  ON public.course_years FOR UPDATE
  TO authenticated USING (true);

CREATE POLICY "Todos podem deletar anos"
  ON public.course_years FOR DELETE
  TO authenticated USING (true);

CREATE POLICY "Todos podem ver semestres"
  ON public.course_semesters FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "Todos podem inserir semestres"
  ON public.course_semesters FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "Todos podem atualizar semestres"
  ON public.course_semesters FOR UPDATE
  TO authenticated USING (true);

CREATE POLICY "Todos podem deletar semestres"
  ON public.course_semesters FOR DELETE
  TO authenticated USING (true);

-- 12. Criar triggers para updated_at
CREATE OR REPLACE FUNCTION public.update_courses_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER update_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.update_courses_updated_at();

CREATE TRIGGER update_course_years_updated_at
  BEFORE UPDATE ON public.course_years
  FOR EACH ROW EXECUTE FUNCTION public.update_courses_updated_at();

CREATE TRIGGER update_course_semesters_updated_at
  BEFORE UPDATE ON public.course_semesters
  FOR EACH ROW EXECUTE FUNCTION public.update_courses_updated_at();