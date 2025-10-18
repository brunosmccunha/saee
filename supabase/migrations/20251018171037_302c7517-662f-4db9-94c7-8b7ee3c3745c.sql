-- Limpar registros órfãos e criar estrutura nova

-- 1. Remover todos os registros de course_disciplines e paees temporariamente
TRUNCATE public.course_disciplines CASCADE;
TRUNCATE public.paees CASCADE;

-- 2. Criar tabela de cursos
CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  group_id uuid REFERENCES public.groups(id),
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- 3. Criar tabela de anos dos cursos
CREATE TABLE public.course_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  year integer NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(course_id, year)
);

-- 4. Criar tabela de semestres dos anos
CREATE TABLE public.course_semesters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_year_id uuid NOT NULL REFERENCES public.course_years(id) ON DELETE CASCADE,
  semester integer NOT NULL CHECK (semester IN (1, 2)),
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(course_year_id, semester)
);

-- 5. Adicionar constraints às tabelas relacionadas
ALTER TABLE public.course_disciplines 
  ADD CONSTRAINT course_disciplines_course_semester_id_fkey 
  FOREIGN KEY (course_semester_id) REFERENCES public.course_semesters(id) ON DELETE CASCADE;

ALTER TABLE public.paees 
  ADD CONSTRAINT paees_course_semester_id_fkey 
  FOREIGN KEY (course_semester_id) REFERENCES public.course_semesters(id) ON DELETE CASCADE;

-- 6. Habilitar RLS
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_semesters ENABLE ROW LEVEL SECURITY;

-- 7. Criar políticas RLS
CREATE POLICY "Todos podem ver cursos" ON public.courses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Todos podem inserir cursos" ON public.courses FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Todos podem atualizar cursos" ON public.courses FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Todos podem deletar cursos" ON public.courses FOR DELETE TO authenticated USING (true);

CREATE POLICY "Todos podem ver anos" ON public.course_years FOR SELECT TO authenticated USING (true);
CREATE POLICY "Todos podem inserir anos" ON public.course_years FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Todos podem atualizar anos" ON public.course_years FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Todos podem deletar anos" ON public.course_years FOR DELETE TO authenticated USING (true);

CREATE POLICY "Todos podem ver semestres" ON public.course_semesters FOR SELECT TO authenticated USING (true);
CREATE POLICY "Todos podem inserir semestres" ON public.course_semesters FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Todos podem atualizar semestres" ON public.course_semesters FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Todos podem deletar semestres" ON public.course_semesters FOR DELETE TO authenticated USING (true);

-- 8. Criar triggers para updated_at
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