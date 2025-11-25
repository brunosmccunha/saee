-- Migration: Fase 1 - Proteger user_roles_cache
-- COM ROLLBACK AUTOMÁTICO

DO $$
DECLARE
  v_test_result boolean;
  v_count integer;
BEGIN
  RAISE NOTICE '🔄 Iniciando Fase 1 - Proteção de user_roles_cache...';

  -- ═══════════════════════════════════════════════════════════
  -- PASSO 1: Remover policy problemática de user_permissions_cache
  -- ═══════════════════════════════════════════════════════════
  RAISE NOTICE '📝 Passo 1: Removendo policy problemática...';
  
  DROP POLICY IF EXISTS "user_permissions_cache_admin_view_all" ON user_permissions_cache;
  
  RAISE NOTICE '✅ Passo 1 concluído';

  -- ═══════════════════════════════════════════════════════════
  -- PASSO 2: Habilitar RLS em user_roles_cache
  -- ═══════════════════════════════════════════════════════════
  RAISE NOTICE '📝 Passo 2: Habilitando RLS em user_roles_cache...';
  
  ALTER TABLE public.user_roles_cache ENABLE ROW LEVEL SECURITY;
  
  RAISE NOTICE '✅ Passo 2 concluído';

  -- ═══════════════════════════════════════════════════════════
  -- PASSO 3: Criar policy para usuários verem suas próprias roles
  -- ═══════════════════════════════════════════════════════════
  RAISE NOTICE '📝 Passo 3: Criando policy users_view_own_roles...';
  
  CREATE POLICY "users_view_own_roles"
  ON public.user_roles_cache
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());
  
  RAISE NOTICE '✅ Passo 3 concluído';

  -- ═══════════════════════════════════════════════════════════
  -- VERIFICAÇÕES DE SEGURANÇA
  -- ═══════════════════════════════════════════════════════════
  RAISE NOTICE '🔍 Executando verificações de segurança...';

  -- Verificação 1: has_role ainda funciona?
  SELECT has_role('14191a9e-12a4-496f-a945-739532c93a12'::uuid, 'system_admin') INTO v_test_result;
  IF v_test_result IS NOT TRUE THEN
    RAISE EXCEPTION '❌ FALHA: has_role() não está funcionando corretamente!';
  END IF;
  RAISE NOTICE '✅ Verificação 1: has_role() funciona';

  -- Verificação 2: is_system_admin ainda funciona?
  SELECT is_system_admin('14191a9e-12a4-496f-a945-739532c93a12'::uuid) INTO v_test_result;
  IF v_test_result IS NOT TRUE THEN
    RAISE EXCEPTION '❌ FALHA: is_system_admin() não está funcionando corretamente!';
  END IF;
  RAISE NOTICE '✅ Verificação 2: is_system_admin() funciona';

  -- Verificação 3: Dados ainda existem na tabela?
  SELECT COUNT(*) INTO v_count FROM user_roles_cache;
  IF v_count < 90 THEN
    RAISE EXCEPTION '❌ FALHA: user_roles_cache tem menos registros que esperado (%)', v_count;
  END IF;
  RAISE NOTICE '✅ Verificação 3: % registros preservados', v_count;

  RAISE NOTICE '══════════════════════════════════════════════════════════';
  RAISE NOTICE '🎉 FASE 1 CONCLUÍDA COM SUCESSO!';
  RAISE NOTICE '══════════════════════════════════════════════════════════';

EXCEPTION
  WHEN OTHERS THEN
    -- ═══════════════════════════════════════════════════════════
    -- ROLLBACK AUTOMÁTICO
    -- ═══════════════════════════════════════════════════════════
    RAISE NOTICE '⚠️ ERRO DETECTADO: %', SQLERRM;
    RAISE NOTICE '🔄 Iniciando ROLLBACK AUTOMÁTICO...';
    
    -- Desfazer Passo 3
    DROP POLICY IF EXISTS "users_view_own_roles" ON user_roles_cache;
    
    -- Desfazer Passo 2
    ALTER TABLE public.user_roles_cache DISABLE ROW LEVEL SECURITY;
    
    -- Desfazer Passo 1 (recriar policy original)
    DROP POLICY IF EXISTS "user_permissions_cache_admin_view_all" ON user_permissions_cache;
    CREATE POLICY "user_permissions_cache_admin_view_all"
    ON user_permissions_cache FOR SELECT
    USING (EXISTS ( 
      SELECT 1 FROM user_roles_cache urc 
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    ));
    
    RAISE NOTICE '✅ ROLLBACK CONCLUÍDO - Sistema restaurado ao estado anterior';
    RAISE EXCEPTION 'Fase 1 falhou e foi revertida automaticamente. Erro original: %', SQLERRM;
END $$;