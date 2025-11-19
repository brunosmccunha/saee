-- ========================================
-- FASE 2: Corrigir RPC get_own_user_profile_complete para proteger birth_date
-- ========================================

DROP FUNCTION IF EXISTS get_own_user_profile_complete();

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
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  RETURN QUERY
  SELECT 
    u.id,
    u.email,
    u.name,
    u.type,
    u.identifier,
    COALESCE(u.force_password_change, FALSE) as force_password_change,
    u.created_at,
    -- ✅ PROTEÇÃO: birth_date só retorna se usuário tiver permissão
    CASE 
      WHEN user_can_view_sensitive_data(u.id) THEN u.birth_date 
      ELSE NULL 
    END as birth_date,
    -- ✅ PROTEÇÃO: responsible_id só retorna se usuário tiver permissão
    CASE 
      WHEN user_can_view_sensitive_data(u.id) THEN u.responsible_id 
      ELSE NULL 
    END as responsible_id
  FROM users u
  WHERE u.id = v_user_id;
END;
$$;

COMMENT ON FUNCTION get_own_user_profile_complete() IS 
'Retorna perfil completo do usuário autenticado com proteção de dados sensíveis (birth_date, responsible_id)';