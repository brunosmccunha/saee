-- Criar tabela de histórico de edições dos módulos PEA e RAI
CREATE TABLE IF NOT EXISTS public.module_edit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_type TEXT NOT NULL CHECK (module_type IN ('pea', 'rai')),
  module_id UUID NOT NULL,
  editor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  edited_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  fields_edited JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Índices para performance
CREATE INDEX idx_module_edit_history_module ON public.module_edit_history(module_type, module_id);
CREATE INDEX idx_module_edit_history_editor ON public.module_edit_history(editor_id);
CREATE INDEX idx_module_edit_history_date ON public.module_edit_history(edited_at DESC);

-- RLS Policies
ALTER TABLE public.module_edit_history ENABLE ROW LEVEL SECURITY;

-- Docentes podem ver histórico dos módulos que participam
CREATE POLICY "Docentes podem ver histórico" ON public.module_edit_history
  FOR SELECT USING (
    -- Histórico de PEA
    (module_type = 'pea' AND EXISTS (
      SELECT 1 FROM peas WHERE peas.id = module_id AND peas.teacher_id = (
        SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
      )
    ))
    OR
    -- Histórico de RAI
    (module_type = 'rai' AND EXISTS (
      SELECT 1 FROM rais r JOIN peas p ON p.id = r.pea_id 
      WHERE r.id = module_id AND p.teacher_id = (
        SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
      )
    ))
    OR
    -- Admins veem tudo
    is_system_admin((auth.jwt() ->> 'email'::text))
  );

-- Sistema pode inserir registros
CREATE POLICY "Sistema pode inserir histórico" ON public.module_edit_history
  FOR INSERT WITH CHECK (
    editor_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
    OR is_system_admin((auth.jwt() ->> 'email'::text))
  );

-- Comentário na tabela
COMMENT ON TABLE public.module_edit_history IS 'Histórico de edições nos módulos PEA e RAI por docentes';