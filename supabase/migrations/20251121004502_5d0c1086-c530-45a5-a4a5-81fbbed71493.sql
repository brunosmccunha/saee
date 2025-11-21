-- ============================================================================
-- MIGRAÇÃO CRÍTICA: CORREÇÕES DE SEGURANÇA PARA PUBLICAÇÃO
-- ============================================================================
-- FASE 1-5: Correções de políticas RLS, views e funções
-- Data: 2025-11-21
-- ============================================================================

-- ============================================================================
-- FASE 1: Corrigir RLS na tabela users - Bloquear acesso anônimo REAL
-- ============================================================================

-- Remover políticas ineficazes que usam false
DROP POLICY IF EXISTS "block_anonymous_users_restrictive" ON users;
DROP POLICY IF EXISTS "deny_anonymous_users" ON users;

-- Criar política RESTRICTIVE que REALMENTE bloqueia anônimos
CREATE POLICY "require_authentication" ON users
AS RESTRICTIVE
FOR ALL
TO public
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================================
-- FASE 2: Corrigir exposição de hashes em activation_codes
-- ============================================================================

-- Remover política que permite usuários verem códigos criados por eles
DROP POLICY IF EXISTS "admins_view_activation_codes" ON activation_codes;

-- Criar política restrita apenas para admins
CREATE POLICY "only_admins_view_activation_codes" ON activation_codes
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid()) 
  OR has_role(auth.uid(), 'clai_admin'::app_role)
);

-- ============================================================================
-- FASE 3: Corrigir view activation_codes_safe_list para TypeScript
-- ============================================================================

-- DROPAR a view existente antes de recriar
DROP VIEW IF EXISTS activation_codes_safe_list CASCADE;

-- Recriar view com campos calculados necessários
CREATE VIEW activation_codes_safe_list
WITH (security_invoker = true)
AS
SELECT 
  ac.id,
  ac.code_hash,
  ac.created_at,
  ac.expires_at,
  ac.used_at,
  ac.user_id,
  ac.created_by,
  -- Campos calculados para a interface
  CASE 
    WHEN ac.used_at IS NOT NULL THEN 'used'
    WHEN ac.expires_at < NOW() THEN 'expired'
    ELSE 'pending'
  END AS status,
  -- Informações do usuário
  u.email AS user_email,
  u.name AS user_name,
  u.identifier AS user_identifier,
  -- Informações do criador
  creator.name AS created_by_name,
  creator.email AS creator_email
FROM activation_codes ac
LEFT JOIN users u ON u.id = ac.user_id
LEFT JOIN users creator ON creator.id = ac.created_by;

-- ============================================================================
-- FASE 4: Corrigir tipo do RPC validate_activation_code
-- ============================================================================

CREATE OR REPLACE FUNCTION validate_activation_code(p_code_hash text)
RETURNS TABLE (
  is_valid boolean,
  error_message text,
  user_id uuid,
  user_email text,
  code_id uuid,
  expires_at timestamptz,
  user_name text,
  user_identifier text
) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_code activation_codes%ROWTYPE;
  v_user users%ROWTYPE;
BEGIN
  -- Buscar código
  SELECT * INTO v_code
  FROM activation_codes
  WHERE code_hash = p_code_hash;

  -- Código não encontrado
  IF v_code.id IS NULL THEN
    RETURN QUERY SELECT 
      false,
      'Código inválido'::text,
      NULL::uuid,
      NULL::text,
      NULL::uuid,
      NULL::timestamptz,
      NULL::text,
      NULL::text;
    RETURN;
  END IF;

  -- Código já usado
  IF v_code.used_at IS NOT NULL THEN
    RETURN QUERY SELECT 
      false,
      'Código já utilizado'::text,
      NULL::uuid,
      NULL::text,
      NULL::uuid,
      NULL::timestamptz,
      NULL::text,
      NULL::text;
    RETURN;
  END IF;

  -- Código expirado
  IF v_code.expires_at < NOW() THEN
    RETURN QUERY SELECT 
      false,
      'Código expirado'::text,
      NULL::uuid,
      NULL::text,
      NULL::uuid,
      NULL::timestamptz,
      NULL::text,
      NULL::text;
    RETURN;
  END IF;

  -- Buscar dados do usuário
  SELECT * INTO v_user
  FROM users
  WHERE id = v_code.user_id;

  -- Código válido
  RETURN QUERY SELECT 
    true,
    NULL::text,
    v_user.id,
    v_user.email,
    v_code.id,
    v_code.expires_at,
    v_user.name,
    v_user.identifier;
END;
$$;

-- ============================================================================
-- FASE 5: Corrigir search_path em funções SECURITY DEFINER
-- ============================================================================

-- Aplicar search_path em todas as funções que ainda não têm
DO $$
DECLARE
  func_record RECORD;
BEGIN
  FOR func_record IN 
    SELECT 
      n.nspname as schema,
      p.proname as function_name,
      pg_get_function_identity_arguments(p.oid) as args
    FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public'
      AND prosecdef = true
      AND (proconfig IS NULL OR NOT ('search_path=public' = ANY(proconfig)))
      AND p.proname NOT LIKE 'pg_%'
  LOOP
    BEGIN
      EXECUTE format('ALTER FUNCTION %I.%I(%s) SET search_path = public',
        func_record.schema,
        func_record.function_name,
        func_record.args
      );
      RAISE NOTICE 'Fixed search_path for function: %.%(%)', 
        func_record.schema, func_record.function_name, func_record.args;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Could not fix search_path for function %.%(%): %', 
        func_record.schema, func_record.function_name, func_record.args, SQLERRM;
    END;
  END LOOP;
END;
$$;

-- ============================================================================
-- COMENTÁRIOS FINAIS
-- ============================================================================

COMMENT ON POLICY "require_authentication" ON users IS 
  'Política RESTRICTIVE que bloqueia completamente acesso anônimo à tabela users';

COMMENT ON POLICY "only_admins_view_activation_codes" ON activation_codes IS 
  'Apenas admins de sistema e CLAI podem visualizar códigos de ativação';

COMMENT ON VIEW activation_codes_safe_list IS 
  'View com security_invoker que herda RLS e inclui campos calculados para TypeScript';

COMMENT ON FUNCTION validate_activation_code(text) IS 
  'RPC com tipo de retorno padronizado para validação de códigos de ativação';