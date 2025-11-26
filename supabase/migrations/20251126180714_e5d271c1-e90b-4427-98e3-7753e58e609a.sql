-- ========================================
-- CORREÇÃO DE SEGURANÇA: SET search_path nas funções SECURITY DEFINER
-- Data: 2025-11-26
-- Descrição: Adicionar SET search_path = public às 3 funções SECURITY DEFINER
--            para prevenir ataques de search_path hijacking
-- ========================================

DO $$
DECLARE
  v_step TEXT;
  v_function_count INT;
BEGIN
  RAISE NOTICE '🔧 [SECURITY FIX] Iniciando correção de search_path em funções SECURITY DEFINER...';
  
  -- ========================================
  -- PASSO 1: Atualizar detect_permission_inconsistencies
  -- ========================================
  v_step := 'detect_permission_inconsistencies';
  RAISE NOTICE '📝 [STEP 1/3] Atualizando função: %', v_step;
  
  CREATE OR REPLACE FUNCTION public.detect_permission_inconsistencies()
  RETURNS TABLE (
    user_id uuid,
    user_email text,
    user_name text,
    inconsistency_type text,
    description text,
    severity text
  )
  SECURITY DEFINER
  SET search_path = public
  LANGUAGE plpgsql
  AS $func$
  BEGIN
    -- Verificar se usuário é administrador
    IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
      RAISE EXCEPTION 'Acesso negado: apenas administradores podem acessar este relatório';
    END IF;

    RETURN QUERY
    WITH audit AS (
      SELECT * FROM get_user_permissions_audit_report()
    )
    SELECT
      a.user_id,
      a.user_email,
      a.user_name,
      'missing_cache_entry'::text,
      'Usuário não possui entrada no cache de permissões'::text,
      'error'::text
    FROM audit a
    WHERE a.missing_cache_entry = true
    
    UNION ALL
    
    SELECT
      a.user_id,
      a.user_email,
      a.user_name,
      'cache_role_mismatch'::text,
      format('Roles em cache: %s, Roles calculados: %s', 
        array_to_string(a.cached_roles, ', '),
        array_to_string(a.actual_roles, ', ')
      )::text,
      'warning'::text
    FROM audit a
    WHERE a.cache_role_mismatch = true
    
    UNION ALL
    
    SELECT
      a.user_id,
      a.user_email,
      a.user_name,
      'cache_admin_mismatch'::text,
      format('Flags em cache - Admin: %s, CLAI: %s, Grupo: %s | Calculados - Admin: %s, CLAI: %s, Grupo: %s',
        a.cached_is_system_admin, a.cached_is_clai_admin, a.cached_is_group_admin,
        a.actual_is_system_admin, a.actual_is_clai_admin, a.actual_is_group_admin
      )::text,
      'warning'::text
    FROM audit a
    WHERE a.cache_admin_mismatch = true
    
    UNION ALL
    
    SELECT
      a.user_id,
      a.user_email,
      a.user_name,
      'orphan_profiles'::text,
      'Usuário possui perfis sem grupo válido'::text,
      'warning'::text
    FROM audit a
    WHERE a.orphan_profiles = true
    
    UNION ALL
    
    SELECT
      a.user_id,
      a.user_email,
      a.user_name,
      'no_profiles'::text,
      'Usuário não possui nenhum perfil atribuído'::text,
      'info'::text
    FROM audit a
    WHERE a.profile_count = 0;
  END;
  $func$;
  
  RAISE NOTICE '✅ [STEP 1/3] Função % atualizada com search_path = public', v_step;
  
  -- ========================================
  -- PASSO 2: Atualizar get_users_by_ids
  -- ========================================
  v_step := 'get_users_by_ids';
  RAISE NOTICE '📝 [STEP 2/3] Atualizando função: %', v_step;
  
  CREATE OR REPLACE FUNCTION public.get_users_by_ids(user_ids uuid[])
  RETURNS TABLE (
    id uuid,
    name text,
    email text,
    type text,
    identifier text
  )
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public
  AS $func$
  BEGIN
    RETURN QUERY
    SELECT 
      u.id,
      u.name,
      u.email,
      u.type,
      u.identifier
    FROM users u
    WHERE u.id = ANY(user_ids)
      AND (
        -- Mesmo usuário
        u.id = auth.uid()
        OR
        -- Admin geral
        is_administracao_geral_admin((
          SELECT email FROM auth.users WHERE id = auth.uid()
        )::text)
        OR
        -- Coordenador do curso do usuário
        EXISTS (
          SELECT 1 FROM user_bonds ub
          JOIN courses c ON c.id = ub.course_id
          WHERE ub.user_id = u.id
            AND c.coordenador_id = auth.uid()
        )
        OR
        -- Admin de grupo
        EXISTS (
          SELECT 1
          FROM user_profiles up_viewer
          JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
          JOIN user_profiles up_target ON up_target.user_id = u.id
          JOIN profiles p_target ON p_target.id = up_target.profile_id
          WHERE
            up_viewer.user_id = auth.uid()
            AND p_viewer.name = ANY (ARRAY['Administrador','Administradores','CLAI'])
            AND p_viewer.group_id = p_target.group_id
        )
      );
  END;
  $func$;
  
  RAISE NOTICE '✅ [STEP 2/3] Função % atualizada com search_path = public', v_step;
  
  -- ========================================
  -- PASSO 3: Atualizar upsert_aggregated_notification
  -- ========================================
  v_step := 'upsert_aggregated_notification';
  RAISE NOTICE '📝 [STEP 3/3] Atualizando função: %', v_step;
  
  CREATE OR REPLACE FUNCTION public.upsert_aggregated_notification(
    p_user_id UUID,
    p_title TEXT,
    p_message TEXT,
    p_type TEXT,
    p_document_type TEXT,
    p_document_id UUID,
    p_module_number INT DEFAULT NULL,
    p_module_name TEXT DEFAULT NULL
  )
  RETURNS UUID 
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public
  AS $func$
  DECLARE
    v_existing_notification_id UUID;
    v_existing_metadata JSONB;
    v_new_metadata JSONB;
    v_aggregated_notifications JSONB;
    v_changes_count INT;
    v_modules_list TEXT;
    v_result_id UUID;
  BEGIN
    -- Buscar notificação não lida dos últimos 5 minutos para o mesmo documento
    SELECT id, metadata INTO v_existing_notification_id, v_existing_metadata
    FROM notifications
    WHERE user_id = p_user_id
      AND document_id = p_document_id
      AND document_type = p_document_type
      AND type = p_type
      AND read = false
      AND archived = false
      AND created_at > NOW() - INTERVAL '5 minutes'
    ORDER BY created_at DESC
    LIMIT 1;

    IF v_existing_notification_id IS NOT NULL THEN
      -- Notificação encontrada: agregar
      v_existing_metadata := COALESCE(v_existing_metadata, '{}'::jsonb);
      v_aggregated_notifications := COALESCE(v_existing_metadata->'aggregated_notifications', '[]'::jsonb);
      
      -- Adicionar novo módulo ao array de agregados
      IF p_module_number IS NOT NULL THEN
        v_aggregated_notifications := v_aggregated_notifications || jsonb_build_object(
          'module', p_module_number,
          'module_name', p_module_name,
          'timestamp', NOW()
        )::jsonb;
      END IF;
      
      -- Contar mudanças
      v_changes_count := jsonb_array_length(v_aggregated_notifications);
      
      -- Construir lista de módulos
      SELECT string_agg(DISTINCT (elem->>'module_name')::text, ', ' ORDER BY (elem->>'module_name')::text)
      INTO v_modules_list
      FROM jsonb_array_elements(v_aggregated_notifications) AS elem;
      
      -- Atualizar metadata
      v_new_metadata := jsonb_build_object(
        'module_number', p_module_number,
        'module_name', p_module_name,
        'aggregated_notifications', v_aggregated_notifications,
        'changes_count', v_changes_count
      );
      
      -- Atualizar notificação existente
      UPDATE notifications
      SET 
        message = CASE 
          WHEN v_changes_count > 1 THEN 
            regexp_replace(p_message, ' foi (atualizado|atualizada)', 
              ' - ' || v_changes_count || ' atualizações recentes (' || v_modules_list || ')')
          ELSE p_message
        END,
        metadata = v_new_metadata,
        created_at = NOW() -- Atualizar timestamp para manter no topo
      WHERE id = v_existing_notification_id;
      
      v_result_id := v_existing_notification_id;
    ELSE
      -- Notificação não encontrada: criar nova
      v_new_metadata := jsonb_build_object(
        'module_number', p_module_number,
        'module_name', p_module_name,
        'aggregated_notifications', CASE 
          WHEN p_module_number IS NOT NULL THEN
            jsonb_build_array(
              jsonb_build_object(
                'module', p_module_number,
                'module_name', p_module_name,
                'timestamp', NOW()
              )
            )
          ELSE '[]'::jsonb
        END,
        'changes_count', 1
      );
      
      INSERT INTO notifications (user_id, title, message, type, document_type, document_id, metadata)
      VALUES (p_user_id, p_title, p_message, p_type, p_document_type, p_document_id, v_new_metadata)
      RETURNING id INTO v_result_id;
    END IF;
    
    RETURN v_result_id;
  END;
  $func$;
  
  RAISE NOTICE '✅ [STEP 3/3] Função % atualizada com search_path = public', v_step;
  
  -- ========================================
  -- VALIDAÇÃO: Verificar se as 3 funções têm search_path configurado
  -- ========================================
  RAISE NOTICE '🔍 [VALIDATION] Verificando configuração das funções...';
  
  SELECT COUNT(*)::INT INTO v_function_count
  FROM pg_proc p
  JOIN pg_namespace n ON p.pronamespace = n.oid
  WHERE n.nspname = 'public'
    AND p.proname IN ('detect_permission_inconsistencies', 'get_users_by_ids', 'upsert_aggregated_notification')
    AND prosecdef = true  -- SECURITY DEFINER
    AND proconfig IS NOT NULL
    AND 'search_path=public' = ANY(proconfig);
  
  IF v_function_count <> 3 THEN
    RAISE EXCEPTION 'Validação falhou: apenas % de 3 funções têm search_path configurado', v_function_count;
  END IF;
  
  RAISE NOTICE '✅ [VALIDATION] Todas as 3 funções têm search_path = public configurado';
  RAISE NOTICE '🎉 [SUCCESS] Correção de segurança concluída com sucesso!';
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '❌ [ERROR] Erro ao atualizar função %: %', v_step, SQLERRM;
    RAISE NOTICE '🔄 [ROLLBACK] Revertendo todas as alterações...';
    RAISE;
END $$;

-- ========================================
-- INSTRUÇÕES DE ROLLBACK MANUAL (caso necessário)
-- ========================================

-- Para reverter manualmente, executar as definições originais sem SET search_path:
-- 1. Buscar nas migrations originais as definições sem SET search_path
-- 2. Recriar as funções removendo a linha SET search_path = public

-- ========================================
-- TESTES PÓS-MIGRAÇÃO
-- ========================================

-- Verificar configuração:
-- SELECT proname, proconfig 
-- FROM pg_proc p
-- JOIN pg_namespace n ON p.pronamespace = n.oid
-- WHERE n.nspname = 'public'
--   AND proname IN ('detect_permission_inconsistencies', 'get_users_by_ids', 'upsert_aggregated_notification');