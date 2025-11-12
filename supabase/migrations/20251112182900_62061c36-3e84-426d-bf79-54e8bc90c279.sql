-- ========================================
-- CORRIGIR ERRO "SET is not allowed in a non-volatile function"
-- ========================================

-- Recriar a função get_user_id_by_email como VOLATILE
-- (necessário porque usa SET LOCAL row_security = off)
CREATE OR REPLACE FUNCTION public.get_user_id_by_email(_email text)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE  -- ✅ Mudança de STABLE para VOLATILE para permitir SET LOCAL
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Desabilitar RLS temporariamente para esta transação
  SET LOCAL row_security = off;
  
  SELECT id INTO v_user_id
  FROM public.users
  WHERE email = _email
  LIMIT 1;
  
  RETURN v_user_id;
END;
$$;