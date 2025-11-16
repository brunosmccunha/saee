-- Função de diagnóstico completo para contexto de autenticação
CREATE OR REPLACE FUNCTION get_current_auth_context()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  result := jsonb_build_object(
    'auth_uid', auth.uid(),
    'auth_role', auth.role(),
    'session_user', session_user,
    'current_user', current_user,
    'jwt_claims', auth.jwt(),
    'timestamp', now()
  );
  
  RETURN result;
END;
$$;