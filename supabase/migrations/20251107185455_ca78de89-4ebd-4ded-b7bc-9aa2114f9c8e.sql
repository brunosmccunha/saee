-- FASE 3: Corrigir RLS para responsáveis verem apenas PAEEs de seus menores

-- Adicionar policy específica para responsáveis (se não existir)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'paees' 
    AND policyname = 'Responsáveis veem PAEEs apenas de estudantes vinculados'
  ) THEN
    CREATE POLICY "Responsáveis veem PAEEs apenas de estudantes vinculados"
    ON public.paees FOR SELECT
    USING (
      -- Responsável só vê PAEEs de estudantes onde ele é o responsible_id
      student_id IN (
        SELECT id FROM public.users 
        WHERE responsible_id = (
          SELECT id FROM public.users WHERE email = auth.jwt()->>'email'
        )
      )
    );
  END IF;
END $$;