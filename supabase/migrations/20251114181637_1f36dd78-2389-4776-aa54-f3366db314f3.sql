-- ========================================
-- PARTE 1: Habilitar RLS para deadline_alerts_enriched
-- ========================================
ALTER MATERIALIZED VIEW deadline_alerts_enriched OWNER TO postgres;

-- Criar política RLS para a view (apenas se suportado)
-- Nota: Materialized views não suportam RLS diretamente, então vamos 
-- filtrar no código React baseado em permissões

-- ========================================
-- PARTE 2: Criar função user_can_view_sensitive_data() COMPLETA
-- ========================================
CREATE OR REPLACE FUNCTION public.user_can_view_sensitive_data(target_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_email text;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  SELECT email INTO v_email FROM users WHERE id = v_user_id;
  
  -- Próprio usuário pode ver seus próprios dados
  IF v_user_id = target_user_id THEN
    RETURN true;
  END IF;
  
  -- Admin do sistema pode ver todos
  IF is_system_admin(v_email) THEN
    RETURN true;
  END IF;
  
  -- Admin do mesmo grupo pode ver usuários do grupo
  IF EXISTS (
    SELECT 1
    FROM user_profiles up_target
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    JOIN user_profiles up_current ON up_current.user_id = v_user_id
    JOIN profiles p_current ON p_current.id = up_current.profile_id
    WHERE up_target.user_id = target_user_id
      AND p_target.group_id = p_current.group_id
      AND p_current.name = 'Administradores'
  ) THEN
    RETURN true;
  END IF;
  
  -- Responsável por menor pode ver dados do menor
  IF EXISTS (
    SELECT 1 FROM users
    WHERE id = target_user_id
      AND responsible_id = v_user_id
  ) THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;

-- ========================================
-- PARTE 3: Atualizar policy de users
-- ========================================
DROP POLICY IF EXISTS users_view_allowed ON users;

CREATE POLICY users_view_sensitive_data ON users
FOR SELECT USING (user_can_view_sensitive_data(id));

-- ========================================
-- PARTE 4: Adicionar policies para paee_authorization_requests
-- ========================================

-- Helper: obter user_id a partir de user em auth
CREATE OR REPLACE FUNCTION get_user_id_from_auth()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM users WHERE id = auth.uid() LIMIT 1;
$$;

-- Policy para UPDATE
DROP POLICY IF EXISTS paee_authorization_requests_update ON paee_authorization_requests;

CREATE POLICY paee_authorization_requests_update ON paee_authorization_requests
FOR UPDATE USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR requested_by = auth.uid()
  OR responded_by = auth.uid()
  OR confirmed_by = auth.uid()
  OR cancelled_by = auth.uid()
);

-- Policy para DELETE
DROP POLICY IF EXISTS paee_authorization_requests_delete ON paee_authorization_requests;

CREATE POLICY paee_authorization_requests_delete ON paee_authorization_requests
FOR DELETE USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR (requested_by = auth.uid() AND status = 'pending_authorization')
);

-- ========================================
-- PARTE 5: Implementar Rate Limiting para password_recovery_requests
-- ========================================

-- Criar função de validação
CREATE OR REPLACE FUNCTION check_password_recovery_rate_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO request_count
  FROM password_recovery_requests
  WHERE request_ip = NEW.request_ip
    AND requested_at > NOW() - INTERVAL '24 hours';
  
  IF request_count >= 5 THEN
    RAISE EXCEPTION 'Rate limit exceeded: maximum 5 password recovery requests per 24 hours per IP';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger
DROP TRIGGER IF EXISTS validate_password_recovery_rate_limit_trigger ON password_recovery_requests;

CREATE TRIGGER validate_password_recovery_rate_limit_trigger
BEFORE INSERT ON password_recovery_requests
FOR EACH ROW
EXECUTE FUNCTION check_password_recovery_rate_limit();

-- ========================================
-- PARTE 6: Adicionar índice para performance de rate limiting
-- ========================================
CREATE INDEX IF NOT EXISTS idx_password_recovery_ip_time 
ON password_recovery_requests(request_ip, requested_at);