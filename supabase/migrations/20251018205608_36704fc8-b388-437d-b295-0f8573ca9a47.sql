-- Criar tabela para módulos do PAEE (1-6)
CREATE TABLE IF NOT EXISTS public.paee_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paee_id uuid REFERENCES public.paees(id) ON DELETE CASCADE NOT NULL,
  module_number integer NOT NULL CHECK (module_number BETWEEN 1 AND 6),
  module_data jsonb NOT NULL DEFAULT '{}',
  completed boolean NOT NULL DEFAULT false,
  last_updated_by uuid REFERENCES public.users(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(paee_id, module_number)
);

-- Index para busca rápida
CREATE INDEX IF NOT EXISTS idx_paee_modules_paee ON public.paee_modules(paee_id);
CREATE INDEX IF NOT EXISTS idx_paee_modules_number ON public.paee_modules(module_number);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_paee_modules_updated_at
  BEFORE UPDATE ON public.paee_modules
  FOR EACH ROW
  EXECUTE FUNCTION public.update_paees_updated_at();

-- Criar tabela PEI (um por disciplina por semestre)
CREATE TABLE IF NOT EXISTS public.peis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paee_id uuid REFERENCES public.paees(id) ON DELETE CASCADE NOT NULL,
  discipline_id uuid REFERENCES public.disciplines(id) NOT NULL,
  course_semester_id uuid REFERENCES public.course_semesters(id) NOT NULL,
  teacher_id uuid REFERENCES public.users(id) NOT NULL,
  status text NOT NULL DEFAULT 'Em elaboração',
  needs_pei boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.users(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(paee_id, discipline_id, course_semester_id)
);

-- Index para busca rápida
CREATE INDEX IF NOT EXISTS idx_peis_paee ON public.peis(paee_id);
CREATE INDEX IF NOT EXISTS idx_peis_discipline ON public.peis(discipline_id);
CREATE INDEX IF NOT EXISTS idx_peis_semester ON public.peis(course_semester_id);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_peis_updated_at
  BEFORE UPDATE ON public.peis
  FOR EACH ROW
  EXECUTE FUNCTION public.update_paees_updated_at();

-- Criar tabela para módulos do PEI (7-11)
CREATE TABLE IF NOT EXISTS public.pei_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pei_id uuid REFERENCES public.peis(id) ON DELETE CASCADE NOT NULL,
  module_number integer NOT NULL CHECK (module_number BETWEEN 7 AND 11),
  module_data jsonb NOT NULL DEFAULT '{}',
  completed boolean NOT NULL DEFAULT false,
  last_updated_by uuid REFERENCES public.users(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(pei_id, module_number)
);

-- Index para busca rápida
CREATE INDEX IF NOT EXISTS idx_pei_modules_pei ON public.pei_modules(pei_id);
CREATE INDEX IF NOT EXISTS idx_pei_modules_number ON public.pei_modules(module_number);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_pei_modules_updated_at
  BEFORE UPDATE ON public.pei_modules
  FOR EACH ROW
  EXECUTE FUNCTION public.update_paees_updated_at();

-- Enable RLS
ALTER TABLE public.paee_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pei_modules ENABLE ROW LEVEL SECURITY;

-- RLS Policies para paee_modules
CREATE POLICY "Usuários autenticados podem ver módulos dos PAEEs do seu grupo"
ON public.paee_modules FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.paees p
    WHERE p.id = paee_modules.paee_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
    )
  )
);

CREATE POLICY "Usuários autenticados podem inserir módulos PAEE"
ON public.paee_modules FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.paees p
    WHERE p.id = paee_modules.paee_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
    )
  )
);

CREATE POLICY "Usuários autenticados podem atualizar módulos PAEE"
ON public.paee_modules FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.paees p
    WHERE p.id = paee_modules.paee_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
    )
  )
);

-- RLS Policies para peis
CREATE POLICY "Usuários autenticados podem ver PEIs do seu grupo"
ON public.peis FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.paees p
    WHERE p.id = peis.paee_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
    )
  )
  OR teacher_id = (SELECT id FROM public.users WHERE email = (auth.jwt() ->> 'email')::text)
);

CREATE POLICY "Usuários autenticados podem criar PEIs"
ON public.peis FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.paees p
    WHERE p.id = peis.paee_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
    )
  )
);

CREATE POLICY "Usuários autenticados podem atualizar PEIs"
ON public.peis FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.paees p
    WHERE p.id = peis.paee_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
    )
  )
  OR teacher_id = (SELECT id FROM public.users WHERE email = (auth.jwt() ->> 'email')::text)
);

-- RLS Policies para pei_modules
CREATE POLICY "Usuários autenticados podem ver módulos dos PEIs do seu grupo"
ON public.pei_modules FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.peis pei
    JOIN public.paees p ON p.id = pei.paee_id
    WHERE pei.id = pei_modules.pei_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
      OR pei.teacher_id = (SELECT id FROM public.users WHERE email = (auth.jwt() ->> 'email')::text)
    )
  )
);

CREATE POLICY "Usuários autenticados podem inserir módulos PEI"
ON public.pei_modules FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.peis pei
    JOIN public.paees p ON p.id = pei.paee_id
    WHERE pei.id = pei_modules.pei_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
      OR pei.teacher_id = (SELECT id FROM public.users WHERE email = (auth.jwt() ->> 'email')::text)
    )
  )
);

CREATE POLICY "Usuários autenticados podem atualizar módulos PEI"
ON public.pei_modules FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.peis pei
    JOIN public.paees p ON p.id = pei.paee_id
    WHERE pei.id = pei_modules.pei_id
    AND (
      p.group_id = public.get_user_group_id((auth.jwt() ->> 'email')::text)
      OR public.is_system_admin((auth.jwt() ->> 'email')::text)
      OR pei.teacher_id = (SELECT id FROM public.users WHERE email = (auth.jwt() ->> 'email')::text)
    )
  )
);