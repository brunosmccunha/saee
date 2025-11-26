-- ============================================================
-- POLÍTICA RLS: Administradores Visualizam Códigos de Ativação
-- ============================================================
-- Objetivo: Permitir que administradores (Administração Geral) 
-- visualizem todos os códigos de ativação via activation_codes_safe_list

DO $$ 
DECLARE
  v_policy_exists boolean;
  v_function_exists boolean;
BEGIN
  -- Log início
  RAISE NOTICE 'Iniciando criação de política RLS para activation_codes...';

  -- Verificar se função is_administracao_geral_admin(_user_id uuid) existe
  SELECT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public'
      AND p.proname = 'is_administracao_geral_admin'
      AND pg_get_function_arguments(p.oid) LIKE '%uuid%'
  ) INTO v_function_exists;

  IF NOT v_function_exists THEN
    RAISE EXCEPTION 'Função is_administracao_geral_admin(_user_id uuid) não existe';
  END IF;

  RAISE NOTICE '✓ Função is_administracao_geral_admin validada';

  -- Criar política SELECT para administradores
  CREATE POLICY "admins_view_activation_codes" ON public.activation_codes
    FOR SELECT
    TO authenticated
    USING (
      public.is_administracao_geral_admin(auth.uid())
    );

  RAISE NOTICE '✓ Política "admins_view_activation_codes" criada';

  -- Verificar se política foi criada
  SELECT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'activation_codes' 
      AND policyname = 'admins_view_activation_codes'
  ) INTO v_policy_exists;

  IF NOT v_policy_exists THEN
    RAISE EXCEPTION 'Falha na verificação: política não foi criada';
  END IF;

  RAISE NOTICE '✓ Política verificada com sucesso';
  RAISE NOTICE '✅ Migração concluída com sucesso!';

EXCEPTION 
  WHEN OTHERS THEN
    -- Rollback automático em caso de erro
    RAISE NOTICE '❌ Erro detectado: %. Iniciando rollback...', SQLERRM;
    
    DROP POLICY IF EXISTS "admins_view_activation_codes" ON public.activation_codes;
    
    RAISE NOTICE '↩️  Rollback concluído';
    RAISE EXCEPTION 'Migração falhou e foi revertida: %', SQLERRM;
END $$;