-- Dropar TODAS as versões anteriores da função
DROP FUNCTION IF EXISTS get_own_user_profile();

-- Recriar versão limpa e otimizada
CREATE OR REPLACE FUNCTION get_own_user_profile()
RETURNS TABLE(
  id uuid,
  email text,
  force_password_change boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Pegar ID do usuário autenticado
  v_user_id := auth.uid();
  
  -- Se não autenticado, retornar vazio
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  -- Retornar dados do usuário (query simples e rápida)
  RETURN QUERY
  SELECT 
    u.id,
    u.email,
    COALESCE(u.force_password_change, false) as force_password_change
  FROM users u
  WHERE u.id = v_user_id
  LIMIT 1;
END;
$$;

-- Garantir permissões
GRANT EXECUTE ON FUNCTION get_own_user_profile() TO authenticated;

COMMENT ON FUNCTION get_own_user_profile() IS 'Retorna dados do próprio perfil do usuário autenticado - versão otimizada e limpa';