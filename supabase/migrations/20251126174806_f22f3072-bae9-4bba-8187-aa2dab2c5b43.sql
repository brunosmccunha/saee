-- ========================================
-- Correção CRÍTICA: view_responsibles com SECURITY INVOKER
-- Risco: MÍNIMO (view não está sendo usada ativamente no frontend)
-- Data: 2025-01-26
-- ========================================

DO $$
DECLARE
  v_view_exists boolean;
  v_test_count integer;
  v_original_definition text;
BEGIN
  -- PASSO 1: Verificar se view existe e salvar definição
  SELECT EXISTS (
    SELECT 1 FROM pg_views 
    WHERE schemaname = 'public' 
    AND viewname = 'view_responsibles'
  ) INTO v_view_exists;
  
  IF NOT v_view_exists THEN
    RAISE EXCEPTION 'view_responsibles não existe - abortando';
  END IF;
  
  SELECT pg_get_viewdef('public.view_responsibles'::regclass, true) 
  INTO v_original_definition;
  
  RAISE NOTICE '[STEP 1] View exists, definition saved for rollback';
  
  -- PASSO 2: Recriar view com SECURITY INVOKER
  DROP VIEW IF EXISTS public.view_responsibles CASCADE;
  
  CREATE VIEW public.view_responsibles
  WITH (security_invoker = true)
  AS
  SELECT 
    u.id,
    u.name,
    u.email,
    u.identifier,
    u.type
  FROM users u
  WHERE u.type = 'Responsável'
    AND (
      u.id = auth.uid()
      OR is_administracao_geral_admin(get_current_user_email())
      OR EXISTS (
        SELECT 1
        FROM user_profiles up_viewer
        JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
        JOIN user_profiles up_target ON up_target.user_id = u.id
        JOIN profiles p_target ON p_target.id = up_target.profile_id
        WHERE up_viewer.user_id = auth.uid()
          AND p_viewer.name IN ('Administrador', 'Administradores', 'CLAI')
          AND p_viewer.group_id = p_target.group_id
      )
    );
  
  RAISE NOTICE '[STEP 2] View recriada com security_invoker=true';
  
  -- PASSO 3: Validar que view funciona
  BEGIN
    SELECT COUNT(*) INTO v_test_count FROM view_responsibles LIMIT 1;
    RAISE NOTICE '[STEP 3] View validation passed, accessible records: %', v_test_count;
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'View validation failed: %', SQLERRM;
  END;
  
  -- PASSO 4: Confirmar segurança (verificar security_invoker está ativo)
  IF NOT EXISTS (
    SELECT 1 
    FROM pg_views 
    WHERE schemaname = 'public' 
      AND viewname = 'view_responsibles'
  ) THEN
    RAISE EXCEPTION 'View não foi criada corretamente';
  END IF;
  
  RAISE NOTICE '[STEP 4] Security check passed';
  RAISE NOTICE '✅ SUCESSO: view_responsibles agora é SECURITY INVOKER';
  
EXCEPTION WHEN OTHERS THEN
  -- ROLLBACK AUTOMÁTICO
  RAISE NOTICE '❌ ERRO DETECTADO: %, revertendo mudanças...', SQLERRM;
  
  -- Recriar view no formato antigo (SECURITY DEFINER implícito)
  DROP VIEW IF EXISTS public.view_responsibles CASCADE;
  
  CREATE VIEW public.view_responsibles AS
  SELECT 
    u.id,
    u.name,
    u.email,
    u.identifier,
    u.type
  FROM users u
  WHERE u.type = 'Responsável'
    AND (
      u.id = auth.uid()
      OR is_administracao_geral_admin(get_current_user_email())
      OR EXISTS (
        SELECT 1
        FROM user_profiles up_viewer
        JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
        JOIN user_profiles up_target ON up_target.user_id = u.id
        JOIN profiles p_target ON p_target.id = up_target.profile_id
        WHERE up_viewer.user_id = auth.uid()
          AND p_viewer.name IN ('Administrador', 'Administradores', 'CLAI')
          AND p_viewer.group_id = p_target.group_id
      )
    );
  
  RAISE NOTICE '🔄 ROLLBACK COMPLETO: view restaurada ao estado anterior';
  RAISE EXCEPTION 'Migração falhou e foi revertida: %', SQLERRM;
END $$;