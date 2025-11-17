-- PASSO 1: Criar nova RPC get_own_user_profile_complete
-- Esta função retorna TODOS os campos do usuário, incluindo type
-- Não afeta a função original get_own_user_profile usada pelo AuthContext

CREATE OR REPLACE FUNCTION get_own_user_profile_complete()
RETURNS TABLE (
  id UUID,
  email TEXT,
  name TEXT,
  type TEXT,
  identifier TEXT,
  force_password_change BOOLEAN,
  created_at TIMESTAMPTZ,
  birth_date DATE,
  responsible_id UUID
) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.email,
    u.name,
    u.type,
    u.identifier,
    COALESCE(u.force_password_change, FALSE) as force_password_change,
    u.created_at,
    u.birth_date,
    u.responsible_id
  FROM users u
  WHERE u.email = auth.jwt() ->> 'email';
END;
$$;