-- Criar tabela para armazenar PAEEs (Plano de Atendimento Educacional Especializado)
CREATE TABLE IF NOT EXISTS public.paees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid NOT NULL REFERENCES public.groups(id),
  student_id uuid NOT NULL REFERENCES public.users(id),
  course_id uuid NOT NULL REFERENCES public.courses(id),
  status text NOT NULL DEFAULT 'Em elaboração',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid REFERENCES public.users(id)
);

-- Habilitar RLS
ALTER TABLE public.paees ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso
CREATE POLICY "Usuários autenticados podem ver PAEEs"
  ON public.paees
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuários autenticados podem criar PAEEs"
  ON public.paees
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar PAEEs"
  ON public.paees
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Usuários autenticados podem deletar PAEEs"
  ON public.paees
  FOR DELETE
  TO authenticated
  USING (true);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_paees_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_paees_updated_at
  BEFORE UPDATE ON public.paees
  FOR EACH ROW
  EXECUTE FUNCTION public.update_paees_updated_at();