-- ✅ FASE 5: Corrigir get_own_user_profile() com logging e tratamento de NULL

CREATE OR REPLACE FUNCTION get_own_user_profile()
RETURNS TABLE(
  id uuid,
  email text,
  name text,
  force_password_change boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  v_user_id uuid;
  v_email text;
BEGIN
  -- Pegar ID do usuário autenticado
  SELECT auth.uid() INTO v_user_id;
  
  -- ✅ NOVO: Logar para debug (visível nos logs do Postgres)
  RAISE NOTICE 'get_own_user_profile: auth.uid() = %', v_user_id;
  
  IF v_user_id IS NULL THEN
    RAISE NOTICE 'get_own_user_profile: auth.uid() is NULL - sessão inválida ou não autenticada';
    RETURN; -- Retorna conjunto vazio
  END IF;
  
  -- Buscar email do auth.users
  SELECT au.email INTO v_email 
  FROM auth.users au 
  WHERE au.id = v_user_id;
  
  RAISE NOTICE 'get_own_user_profile: email = %, buscando user...', v_email;
  
  -- Retornar dados do perfil
  RETURN QUERY
  SELECT 
    v_user_id as id,
    COALESCE(v_email, '') as email,
    COALESCE(u.name, '') as name,
    COALESCE(u.force_password_change, false) as force_password_change
  FROM users u
  WHERE u.id = v_user_id
  LIMIT 1;
  
  -- Se não encontrou user, logar
  IF NOT FOUND THEN
    RAISE NOTICE 'get_own_user_profile: Nenhum registro encontrado na tabela users para id=%', v_user_id;
  END IF;
END;
$$;