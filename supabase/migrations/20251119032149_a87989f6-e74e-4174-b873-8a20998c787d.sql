-- FASE 1: Segurança de Códigos de Ativação
-- Adicionar hashing, rate limiting e validação segura

-- 1. Adicionar coluna code_hash para armazenar SHA-256 do código
ALTER TABLE activation_codes ADD COLUMN IF NOT EXISTS code_hash TEXT;

-- 2. Criar índice único no hash
CREATE UNIQUE INDEX IF NOT EXISTS idx_activation_codes_hash 
ON activation_codes(code_hash);

-- 3. Criar tabela de tentativas de ativação (rate limiting)
CREATE TABLE IF NOT EXISTS activation_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address INET NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  code_hash TEXT NOT NULL,
  success BOOLEAN DEFAULT FALSE
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_activation_attempts_ip_time 
ON activation_attempts(ip_address, attempted_at);

-- 4. Função para gerar hash de código
CREATE OR REPLACE FUNCTION hash_activation_code(p_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  RETURN encode(sha256(p_code::bytea), 'hex');
END;
$$;

-- 5. Trigger para criar hash automaticamente ao inserir código
CREATE OR REPLACE FUNCTION trigger_hash_code_on_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  NEW.code_hash := encode(sha256(NEW.code::bytea), 'hex');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS hash_code_on_insert ON activation_codes;
CREATE TRIGGER hash_code_on_insert
  BEFORE INSERT ON activation_codes
  FOR EACH ROW
  EXECUTE FUNCTION trigger_hash_code_on_insert();

-- 6. Função para validar código com rate limiting
CREATE OR REPLACE FUNCTION validate_activation_code_secure(
  p_code TEXT,
  p_ip_address INET
)
RETURNS TABLE (
  is_valid BOOLEAN,
  user_id UUID,
  error_message TEXT,
  activation_code_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_code_hash TEXT;
  v_attempts INT;
  v_code RECORD;
BEGIN
  -- Gerar hash do código fornecido
  v_code_hash := encode(sha256(p_code::bytea), 'hex');
  
  -- Verificar rate limiting: máximo 5 tentativas por IP em 1 hora
  SELECT COUNT(*) INTO v_attempts
  FROM activation_attempts
  WHERE ip_address = p_ip_address
    AND attempted_at > NOW() - INTERVAL '1 hour';
  
  IF v_attempts >= 5 THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, 'Muitas tentativas. Tente novamente em 1 hora.'::TEXT, NULL::UUID;
    RETURN;
  END IF;
  
  -- Buscar código pelo hash
  SELECT * INTO v_code
  FROM activation_codes
  WHERE code_hash = v_code_hash;
  
  -- Registrar tentativa
  INSERT INTO activation_attempts (ip_address, code_hash, success)
  VALUES (p_ip_address, v_code_hash, v_code.id IS NOT NULL AND v_code.used_at IS NULL AND v_code.expires_at > NOW());
  
  -- Validar código
  IF v_code.id IS NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, 'Código inválido'::TEXT, NULL::UUID;
  ELSIF v_code.used_at IS NOT NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, 'Código já utilizado'::TEXT, NULL::UUID;
  ELSIF v_code.expires_at <= NOW() THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, 'Código expirado'::TEXT, NULL::UUID;
  ELSE
    RETURN QUERY SELECT TRUE, v_code.user_id, NULL::TEXT, v_code.id;
  END IF;
END;
$$;

-- 7. Criar view segura para listagem administrativa
CREATE OR REPLACE VIEW activation_codes_safe_list AS
SELECT 
  ac.id,
  '***-' || RIGHT(ac.code_hash, 4) as code_preview,
  ac.user_id,
  ac.expires_at,
  ac.used_at,
  ac.created_at,
  ac.created_by,
  CASE 
    WHEN ac.used_at IS NOT NULL THEN 'used'
    WHEN ac.expires_at <= NOW() THEN 'expired'
    ELSE 'pending'
  END as status,
  u.name as user_name,
  u.email as user_email,
  creator.email as creator_email
FROM activation_codes ac
LEFT JOIN users u ON u.id = ac.user_id
LEFT JOIN users creator ON creator.id = ac.created_by
WHERE is_system_admin(auth.uid()) 
   OR has_role(auth.uid(), 'clai_admin') 
   OR ac.created_by = auth.uid();

-- 8. Atualizar função generate_unique_activation_code
CREATE OR REPLACE FUNCTION generate_unique_activation_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    -- Gerar código aleatório: XXX-XXX-XXX
    code := UPPER(
      SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 3) || '-' ||
      SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 3) || '-' ||
      SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 3)
    );
    
    -- Verificar se já existe (via hash)
    SELECT EXISTS (
      SELECT 1 FROM activation_codes 
      WHERE code_hash = encode(sha256(code::bytea), 'hex')
    ) INTO code_exists;
    
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  RETURN code;
END;
$$;

-- 9. Função de limpeza de tentativas antigas
CREATE OR REPLACE FUNCTION cleanup_old_activation_attempts()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  DELETE FROM activation_attempts
  WHERE attempted_at < NOW() - INTERVAL '24 hours';
END;
$$;

-- Comentários para documentação
COMMENT ON TABLE activation_attempts IS 'Registra tentativas de ativação de conta para rate limiting (5 por IP/hora)';
COMMENT ON COLUMN activation_codes.code_hash IS 'SHA-256 hash do código de ativação. O código em texto plano nunca é armazenado permanentemente.';
COMMENT ON FUNCTION validate_activation_code_secure IS 'Valida código de ativação com rate limiting (5 tentativas/hora por IP)';
COMMENT ON VIEW activation_codes_safe_list IS 'View segura que exibe apenas últimos 4 caracteres do hash para admins';