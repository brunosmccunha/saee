-- ========================================
-- SOLUÇÃO DEFINITIVA: SECURITY DEFINER para Self-Access
-- ========================================
-- Cria função que bypassa RLS para acesso aos próprios dados
-- Resolve lentidão causada por múltiplas policies PERMISSIVE

CREATE OR REPLACE FUNCTION get_own_user_profile()
RETURNS TABLE(
  id uuid,
  email text,
  force_password_change boolean
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT 
    id, 
    email, 
    COALESCE(force_password_change, false) as force_password_change
  FROM users
  WHERE id = auth.uid()
  LIMIT 1;
$$;

-- Conceder permissão de execução para usuários autenticados
GRANT EXECUTE ON FUNCTION get_own_user_profile() TO authenticated;

COMMENT ON FUNCTION get_own_user_profile() IS 
'Retorna dados do próprio usuário, ignorando RLS para performance máxima. 
Usado em fetchUserData para evitar avaliar todas as 6 policies PERMISSIVE.
SECURITY DEFINER permite bypass controlado e seguro (apenas dados próprios).';

-- ========================================
-- Resultado esperado: login <500ms
-- ========================================