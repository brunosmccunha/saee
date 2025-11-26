-- ========================================
-- CORREÇÃO: Unificar is_system_admin e is_administracao_geral
-- ========================================
-- Bug: is_system_admin verificava perfil "Administrador do Sistema" (não existe)
-- Fix: Ambas as flags agora verificam grupo "Administração Geral"
-- Rollback: Automático via EXCEPTION handler se validação falhar
-- ========================================

DO $$
DECLARE
  v_admin_email TEXT := 'larissa.caju@ifpb.edu.br';
  v_test_result JSONB;
  v_is_system_admin BOOLEAN;
  v_is_administracao_geral BOOLEAN;
BEGIN
  RAISE NOTICE '🔧 Iniciando correção do bug is_system_admin...';
  
  -- ========================================
  -- PASSO 1: Atualizar função get_all_user_permissions_data
  -- ========================================
  RAISE NOTICE '📝 Atualizando função get_all_user_permissions_data...';
  
  CREATE OR REPLACE FUNCTION public.get_all_user_permissions_data(user_email text)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public
  AS $func$
  DECLARE
    user_id_var uuid;
    is_admin boolean;
    result jsonb;
  BEGIN
    -- Buscar user_id do email
    SELECT id INTO user_id_var 
    FROM auth.users 
    WHERE email = user_email;
    
    IF user_id_var IS NULL THEN
      RETURN jsonb_build_object(
        'is_system_admin', false,
        'is_administracao_geral', false,
        'permissions', '[]'::jsonb
      );
    END IF;
    
    -- ✅ UNIFICADO: Verificar se pertence ao grupo "Administração Geral"
    -- com perfil "Administradores" ou "CLAI"
    SELECT EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = user_id_var
        AND g.name = 'Administração Geral'
        AND p.name IN ('Administradores', 'CLAI')
    ) INTO is_admin;
    
    -- ✅ Ambas as flags retornam o mesmo valor
    result := jsonb_build_object(
      'is_system_admin', is_admin,
      'is_administracao_geral', is_admin
    );
    
    -- Buscar permissões do usuário
    result := result || jsonb_build_object(
      'permissions',
      COALESCE(
        (SELECT jsonb_agg(DISTINCT perm.permission::text)
         FROM user_profiles up
         JOIN permissions perm ON perm.profile_id = up.profile_id
         WHERE up.user_id = user_id_var),
        '[]'::jsonb
      )
    );
    
    RETURN result;
  END;
  $func$;
  
  RAISE NOTICE '✅ Função atualizada com sucesso';
  
  -- ========================================
  -- PASSO 2: Validar que admin retorna is_system_admin = true
  -- ========================================
  RAISE NOTICE '🧪 Testando admin conhecido (%s)...', v_admin_email;
  
  SELECT get_all_user_permissions_data(v_admin_email) INTO v_test_result;
  v_is_system_admin := (v_test_result->>'is_system_admin')::boolean;
  v_is_administracao_geral := (v_test_result->>'is_administracao_geral')::boolean;
  
  IF NOT v_is_system_admin THEN
    RAISE EXCEPTION '❌ VALIDAÇÃO FALHOU: Admin não retornou is_system_admin = true (resultado: %)', v_test_result;
  END IF;
  
  IF NOT v_is_administracao_geral THEN
    RAISE EXCEPTION '❌ VALIDAÇÃO FALHOU: Admin não retornou is_administracao_geral = true (resultado: %)', v_test_result;
  END IF;
  
  RAISE NOTICE '✅ Admin validado: is_system_admin = %, is_administracao_geral = %', v_is_system_admin, v_is_administracao_geral;
  
  -- ========================================
  -- PASSO 3: Validar que não-admin retorna false
  -- ========================================
  RAISE NOTICE '🧪 Testando usuário não-admin...';
  
  -- Buscar primeiro usuário que NÃO está no grupo Administração Geral
  SELECT u.email INTO v_admin_email
  FROM auth.users u
  WHERE NOT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = u.id
      AND g.name = 'Administração Geral'
  )
  LIMIT 1;
  
  IF v_admin_email IS NOT NULL THEN
    SELECT get_all_user_permissions_data(v_admin_email) INTO v_test_result;
    v_is_system_admin := (v_test_result->>'is_system_admin')::boolean;
    v_is_administracao_geral := (v_test_result->>'is_administracao_geral')::boolean;
    
    IF v_is_system_admin OR v_is_administracao_geral THEN
      RAISE EXCEPTION '❌ VALIDAÇÃO FALHOU: Não-admin retornou flag admin = true (resultado: %)', v_test_result;
    END IF;
    
    RAISE NOTICE '✅ Não-admin validado: is_system_admin = %, is_administracao_geral = %', v_is_system_admin, v_is_administracao_geral;
  ELSE
    RAISE NOTICE '⚠️ Nenhum usuário não-admin encontrado para testar (todos são admin)';
  END IF;
  
  -- ========================================
  -- SUCESSO
  -- ========================================
  RAISE NOTICE '🎉 Correção aplicada com sucesso! Validações passaram.';
  RAISE NOTICE '📋 Resultado: is_system_admin e is_administracao_geral agora retornam o mesmo valor';
  RAISE NOTICE '✅ Botão "Códigos de Ativação" e outras funcionalidades admin agora funcionam corretamente';
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '❌ ERRO DETECTADO: %', SQLERRM;
    RAISE NOTICE '🔄 Executando ROLLBACK automático...';
    
    -- Restaurar função original (com bug)
    CREATE OR REPLACE FUNCTION public.get_all_user_permissions_data(user_email text)
    RETURNS jsonb
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = public
    AS $func$
    DECLARE
      user_id_var uuid;
      is_system_admin_var boolean;
      is_administracao_geral_var boolean;
      result jsonb;
    BEGIN
      SELECT id INTO user_id_var FROM auth.users WHERE email = user_email;
      
      IF user_id_var IS NULL THEN
        RETURN jsonb_build_object(
          'is_system_admin', false,
          'is_administracao_geral', false,
          'permissions', '[]'::jsonb
        );
      END IF;
      
      -- ❌ BUG: Verifica perfil "Administrador do Sistema" (não existe)
      SELECT EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = user_id_var
          AND p.name = 'Administrador do Sistema'
      ) INTO is_system_admin_var;
      
      -- ✅ Correto: Verifica grupo "Administração Geral"
      SELECT EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        JOIN groups g ON g.id = p.group_id
        WHERE up.user_id = user_id_var
          AND g.name = 'Administração Geral'
          AND p.name IN ('Administradores', 'CLAI')
      ) INTO is_administracao_geral_var;
      
      result := jsonb_build_object(
        'is_system_admin', is_system_admin_var,
        'is_administracao_geral', is_administracao_geral_var
      );
      
      result := result || jsonb_build_object(
        'permissions',
        COALESCE(
          (SELECT jsonb_agg(DISTINCT perm.permission::text)
           FROM user_profiles up
           JOIN permissions perm ON perm.profile_id = up.profile_id
           WHERE up.user_id = user_id_var),
          '[]'::jsonb
        )
      );
      
      RETURN result;
    END;
    $func$;
    
    RAISE NOTICE '🔄 ROLLBACK concluído - função original restaurada';
    RAISE EXCEPTION 'Correção abortada devido a erro: %', SQLERRM;
END $$;