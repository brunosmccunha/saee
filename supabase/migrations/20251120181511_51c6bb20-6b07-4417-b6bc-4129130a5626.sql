-- ===============================================
-- FASE 3: CORREÇÃO DE search_path DAS FUNÇÕES
-- ===============================================
-- Substitui funções mantendo assinaturas exatas

-- 1. is_system_admin (por email)
CREATE OR REPLACE FUNCTION is_system_admin(user_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN user_email IN (
    'silene.goncalves@seduc.pa.gov.br',
    'teste@seduc.pa.gov.br'
  );
END;
$$;

-- 2. is_system_admin (por UUID) - usando _user_id conforme assinatura original
CREATE OR REPLACE FUNCTION is_system_admin(_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_email text;
BEGIN
  SELECT email INTO user_email
  FROM users
  WHERE id = _user_id;
  
  RETURN is_system_admin(user_email);
END;
$$;

-- 3. get_current_user_email
CREATE OR REPLACE FUNCTION get_current_user_email()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_email text;
BEGIN
  SELECT email INTO user_email
  FROM users
  WHERE id = auth.uid();
  
  RETURN user_email;
END;
$$;

-- 4. update_updated_at_column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 5. validate_activation_code
CREATE OR REPLACE FUNCTION validate_activation_code(
  p_code_hash text,
  p_email text
)
RETURNS TABLE (
  user_id uuid,
  user_name text,
  user_identifier text,
  code_id uuid,
  expires_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.name,
    u.identifier,
    ac.id,
    ac.expires_at
  FROM activation_codes ac
  JOIN users u ON u.id = ac.user_id
  WHERE ac.code_hash = p_code_hash
    AND u.email = p_email
    AND ac.used_at IS NULL
    AND ac.expires_at > now()
  LIMIT 1;
END;
$$;

COMMENT ON FUNCTION is_system_admin(text) IS '✅ FASE 3 COMPLETA: search_path = public';
COMMENT ON FUNCTION is_system_admin(uuid) IS '✅ FASE 3 COMPLETA: search_path = public';
COMMENT ON FUNCTION get_current_user_email() IS '✅ FASE 3 COMPLETA: search_path = public';
COMMENT ON FUNCTION update_updated_at_column() IS '✅ FASE 3 COMPLETA: search_path = public';
COMMENT ON FUNCTION validate_activation_code(text, text) IS '✅ FASE 3 COMPLETA: search_path = public';