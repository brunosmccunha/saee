-- ========================================
-- CORREÇÕES DE SEGURANÇA: Users RLS + Activation System
-- ========================================

-- 1. FORTALECER RLS DA TABELA users COM POLÍTICAS RESTRICTIVE
-- ========================================

-- Bloquear todos os acessos não autenticados de forma RESTRITIVA
CREATE POLICY "restrict_anonymous_access_users"
ON public.users
AS RESTRICTIVE
FOR ALL
TO anon
USING (false)
WITH CHECK (false);

-- Garantir que autenticados só vejam dados autorizados
CREATE POLICY "restrict_unauthorized_access_users"
ON public.users
AS RESTRICTIVE
FOR SELECT
TO authenticated
USING (
  id = auth.uid()
  OR is_system_admin(auth.uid())
  OR is_administracao_geral_member()
  OR is_group_admin_of_user(id)
  OR is_coordinator_of_student(id)
  OR is_teacher_of_student(id)
  OR responsible_id = auth.uid()
  OR user_can_view_own_responsible(auth.uid(), id)
);

COMMENT ON POLICY "restrict_anonymous_access_users" ON public.users IS 
'RESTRICTIVE: Bloqueia todo acesso anônimo para proteger dados pessoais';

COMMENT ON POLICY "restrict_unauthorized_access_users" ON public.users IS 
'RESTRICTIVE: Garante que autenticados só vejam dados para os quais têm permissão explícita';

-- 2. CORRIGIR validate_activation_code PARA USAR code_hash
-- ========================================

-- Criar função de rate limiting
CREATE OR REPLACE FUNCTION public.check_activation_rate_limit(p_ip_address INET)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_attempt_count INTEGER;
BEGIN
  -- Contar tentativas na última hora
  SELECT COUNT(*) INTO v_attempt_count
  FROM activation_attempts
  WHERE ip_address = p_ip_address
    AND attempted_at > NOW() - INTERVAL '1 hour';
  
  -- Limite: 5 tentativas por hora
  IF v_attempt_count >= 5 THEN
    RETURN FALSE;
  END IF;
  
  RETURN TRUE;
END;
$$;

COMMENT ON FUNCTION check_activation_rate_limit IS 'Protege contra força bruta: máximo 5 tentativas por IP a cada hora';

-- Remover todas as versões da função validate_activation_code
DROP FUNCTION IF EXISTS public.validate_activation_code(TEXT);
DROP FUNCTION IF EXISTS public.validate_activation_code_secure(TEXT);

-- Criar nova versão com code_hash + rate limiting
CREATE OR REPLACE FUNCTION public.validate_activation_code(
  p_code_hash TEXT,
  p_ip_address INET DEFAULT NULL
)
RETURNS TABLE(is_valid BOOLEAN, user_id UUID, user_email TEXT, error_message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_code_record RECORD;
  v_user_email TEXT;
  v_rate_limit_ok BOOLEAN;
BEGIN
  -- Verificar rate limiting (se IP fornecido)
  IF p_ip_address IS NOT NULL THEN
    v_rate_limit_ok := check_activation_rate_limit(p_ip_address);
    
    IF NOT v_rate_limit_ok THEN
      -- Registrar tentativa bloqueada por rate limit
      INSERT INTO activation_attempts (ip_address, success, code_hash)
      VALUES (p_ip_address, FALSE, p_code_hash);
      
      RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 
        'Muitas tentativas. Aguarde 1 hora antes de tentar novamente.'::TEXT;
      RETURN;
    END IF;
  END IF;
  
  -- Buscar código por HASH (não mais por texto plano)
  SELECT * INTO v_code_record 
  FROM public.activation_codes 
  WHERE code_hash = p_code_hash;
  
  IF NOT FOUND THEN
    -- Registrar tentativa com código inválido
    IF p_ip_address IS NOT NULL THEN
      INSERT INTO activation_attempts (ip_address, success, code_hash)
      VALUES (p_ip_address, FALSE, p_code_hash);
    END IF;
    
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código de ativação inválido'::TEXT;
    RETURN;
  END IF;
  
  -- Verificar se código já foi usado
  IF v_code_record.used_at IS NOT NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código já foi utilizado'::TEXT;
    RETURN;
  END IF;
  
  -- Verificar expiração
  IF v_code_record.expires_at < NOW() THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código expirado'::TEXT;
    RETURN;
  END IF;
  
  -- Sucesso - registrar tentativa bem-sucedida
  IF p_ip_address IS NOT NULL THEN
    INSERT INTO activation_attempts (ip_address, success, code_hash)
    VALUES (p_ip_address, TRUE, p_code_hash);
  END IF;
  
  -- Retornar dados do usuário
  SELECT email INTO v_user_email FROM public.users WHERE id = v_code_record.user_id;
  RETURN QUERY SELECT TRUE, v_code_record.user_id, v_user_email, NULL::TEXT;
END;
$$;

COMMENT ON FUNCTION validate_activation_code IS 'Valida código de ativação usando hash SHA-256 + rate limiting (5 tentativas/hora)';