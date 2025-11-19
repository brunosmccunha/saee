-- ========================================
-- CORREÇÃO 1: Reforçar RLS da Tabela users
-- ========================================

-- Modificar política para verificar grupo e prevenir acesso cross-grupo
DROP POLICY IF EXISTS "users_read_own_data" ON public.users;

CREATE POLICY "users_read_own_or_group_data"
ON public.users FOR SELECT
TO authenticated
USING (
  -- Próprio usuário sempre pode ver
  auth.uid() = id
  
  -- Admin sistema pode ver todos
  OR is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
  
  -- Usuários do mesmo grupo podem ver dados básicos
  -- Dados sensíveis ainda requerem user_can_view_sensitive_data()
  OR EXISTS (
    SELECT 1
    FROM user_profiles up_viewer
    JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN user_profiles up_target ON up_target.user_id = users.id
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_viewer.user_id = auth.uid()
      AND p_viewer.group_id = p_target.group_id
  )
);

COMMENT ON POLICY "users_read_own_or_group_data" ON public.users IS 
'Permite visualizar usuários do mesmo grupo. Dados sensíveis ainda requerem users_view_sensitive_data';

-- ========================================
-- CORREÇÃO 2: Proteger password_recovery_requests
-- ========================================

-- Função de rate limit por identificador (3/24h)
CREATE OR REPLACE FUNCTION check_password_recovery_identifier_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_count INTEGER;
BEGIN
  -- Verificar solicitações recentes para este identificador
  SELECT COUNT(*) INTO request_count
  FROM password_recovery_requests
  WHERE user_identifier = NEW.user_identifier
    AND requested_at > NOW() - INTERVAL '24 hours';
  
  IF request_count >= 3 THEN
    RAISE EXCEPTION 'Rate limit exceeded: maximum 3 password recovery requests per identifier per 24 hours';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger para validar limite por identificador
DROP TRIGGER IF EXISTS enforce_identifier_rate_limit ON password_recovery_requests;
CREATE TRIGGER enforce_identifier_rate_limit
  BEFORE INSERT ON password_recovery_requests
  FOR EACH ROW
  EXECUTE FUNCTION check_password_recovery_identifier_limit();

-- Política RLS para SELECT (apenas admins)
DROP POLICY IF EXISTS "admins_view_recovery_requests" ON password_recovery_requests;
CREATE POLICY "admins_view_recovery_requests"
ON public.password_recovery_requests FOR SELECT
TO authenticated
USING (
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
);

-- Modificar política INSERT para garantir validação
DROP POLICY IF EXISTS "Qualquer um pode criar solicitação" ON password_recovery_requests;

CREATE POLICY "public_can_request_password_recovery"
ON public.password_recovery_requests FOR INSERT
TO public
WITH CHECK (
  status = 'pending'
  AND user_identifier IS NOT NULL
  AND user_identifier != ''
);

COMMENT ON POLICY "public_can_request_password_recovery" ON password_recovery_requests IS
'Permite solicitações públicas de recuperação, mas triggers validam rate limits';

-- Função auxiliar para validar rate limit por IP (usada pela Edge Function)
CREATE OR REPLACE FUNCTION check_password_recovery_rate_limit(p_ip inet)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO request_count
  FROM password_recovery_requests
  WHERE request_ip = p_ip
    AND requested_at > NOW() - INTERVAL '24 hours';
  
  RETURN request_count < 5;
END;
$$;