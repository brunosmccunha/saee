-- Corrigir warnings de segurança: adicionar SET search_path nas funções criadas

-- 1. Corrigir função generate_unique_activation_code
CREATE OR REPLACE FUNCTION public.generate_unique_activation_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT;
  v_exists BOOLEAN;
BEGIN
  LOOP
    v_code := 'CONV-' || upper(substring(md5(random()::text) from 1 for 6));
    SELECT EXISTS(SELECT 1 FROM public.activation_codes WHERE code = v_code) INTO v_exists;
    IF NOT v_exists THEN
      RETURN v_code;
    END IF;
  END LOOP;
END;
$$;

-- 2. Corrigir função validate_activation_code
CREATE OR REPLACE FUNCTION public.validate_activation_code(p_code TEXT)
RETURNS TABLE (
  is_valid BOOLEAN,
  user_id UUID,
  user_email TEXT,
  error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code_record RECORD;
  v_user_email TEXT;
BEGIN
  SELECT * INTO v_code_record FROM public.activation_codes WHERE code = p_code;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código inválido'::TEXT;
    RETURN;
  END IF;
  
  IF v_code_record.used_at IS NOT NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código já foi utilizado'::TEXT;
    RETURN;
  END IF;
  
  IF v_code_record.expires_at < NOW() THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código expirado'::TEXT;
    RETURN;
  END IF;
  
  SELECT email INTO v_user_email FROM public.users WHERE id = v_code_record.user_id;
  RETURN QUERY SELECT TRUE, v_code_record.user_id, v_user_email, NULL::TEXT;
END;
$$;

-- 3. Corrigir função cleanup_expired_activation_codes
CREATE OR REPLACE FUNCTION public.cleanup_expired_activation_codes()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted_count INTEGER;
BEGIN
  DELETE FROM public.activation_codes
  WHERE expires_at < (NOW() - INTERVAL '90 days')
  AND used_at IS NULL;
  
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RETURN v_deleted_count;
END;
$$;