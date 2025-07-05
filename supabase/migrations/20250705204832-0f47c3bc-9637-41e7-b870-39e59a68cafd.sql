
-- Criar tabela para relacionar cursos e disciplinas
CREATE TABLE public.course_disciplines (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  discipline_id UUID NOT NULL REFERENCES public.disciplines(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(course_id, discipline_id)
);

-- Habilitar RLS na tabela
ALTER TABLE public.course_disciplines ENABLE ROW LEVEL SECURITY;

-- Criar políticas RLS
CREATE POLICY "Administradores podem ver todos os relacionamentos curso-disciplina" 
  ON public.course_disciplines 
  FOR ALL
  USING (true);
